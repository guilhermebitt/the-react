# Fluxo da nova engine do THE

Este documento descreve como a nova engine foi organizada e como ela deve ser integrada ao jogo React existente.

O objetivo da engine é separar:

- **Estado da partida**: entidades, turno, mapa, save e logs.
- **Regras**: validação de ações, combate, movimento, IA e RNG.
- **Ações**: comandos enviados pela interface.
- **Eventos**: notificações desacopladas sobre tudo que aconteceu.
- **Apresentação**: componentes React e stores Zustand.

A implementação atual não substitui completamente os stores e a lógica antigos. Ela deve ser introduzida por etapas, permitindo que [src/App.tsx](src/App.tsx) continue funcionando enquanto telas e managers migram para a nova engine.

## 1. Visão geral

```text
Componente React
      |
      | dispatch(Action)
      v
GameEngine.dispatch()
      |
      | validate(state, action)
      v
Action Handler
      |
      v
System / Rule
      |
      | muta GameState
      v
EventBus.emit(GameEvent)
      |
      v
React adapter / Zustand / UI
```

Exemplo completo:

```text
Usuário clica em "Attack"
  -> ActionSection envia { type: "attack", targetId: "snake-1" }
  -> GameEngine verifica se a fase é "playerTurn"
  -> GameEngine verifica se o alvo existe
  -> CombatSystem calcula acerto, dano e redução
  -> os componentes HealthComponent são alterados
  -> EventBus publica "attackResolved" ou "entityDied"
  -> o adapter React atualiza a interface
  -> TurnSystem termina a ação e pode avançar o turno
```

## 2. Estrutura da nova engine

```text
src/engine/
├── GameEngine.ts
├── actions/
│   ├── types.ts
│   └── validate.ts
├── components/
│   ├── stats/
│   ├── tags/
│   └── index.ts
├── core/
│   ├── go-c.ts
│   └── types.ts
├── data/
│   └── enemies.json
├── events/
│   ├── EventBus.ts
│   └── types.ts
├── factories/
│   └── createEntity.ts
├── rules/
│   └── rng.ts
└── systems/
    └── CombatSystem.ts
```

### Responsabilidades

| Parte | Responsabilidade |
| --- | --- |
| `GameEngine` | Inicializa o estado, reúne sistemas e é o ponto de entrada para ações |
| `GameState` | Guarda dados próprios da partida |
| `World` | Registra e consulta GameObjects |
| `GameObject` | Representa entidade por composição de componentes |
| `Component` | Adiciona dados ou comportamento a um GameObject |
| `Action` | Descreve uma intenção enviada pela UI |
| `validate` | Impede ações inválidas antes da execução |
| `System` | Executa uma área de regras, como combate |
| `EventBus` | Publica o que mudou sem acoplar regras à React |
| `TurnSystem` | Deve controlar fases e ordem dos turnos |
| `factory` | Cria entidades padronizadas a partir de dados |

## 3. Estado da partida

[src/engine/core/types.ts](src/engine/core/types.ts) define `GameState`:

```ts
export class GameState {
  world: World = new World();
  phase: GamePhase = "playerTurn";
  entities: Map<ObjectID, Player | Enemy> = new Map();
  entityCount: Map<string, number> = new Map();

  save: number = 0;
  map: string | null = null;
  section: number | null = null;

  terminal: string[] = [];
  log: string[] = [];

  constructor(public rng: number) {}
}
```

### Fases previstas

```ts
type GamePhase =
  | "playerTurn"
  | "enemyTurn"
  | "gameOver";
```

A fase é uma regra da partida, não uma propriedade visual. O componente HUD apenas lê ou recebe essa fase e decide o texto exibido.

Exemplo de equivalência com o jogo atual:

| Engine nova | Sistema atual |
| --- | --- |
| `phase = "playerTurn"` | `game.currentTurn = "player"` |
| `phase = "enemyTurn"` | `game.currentTurn = "enemies"` |
| `phase = "gameOver"` | estado obtido por `Player.isDead()` |
| `world` | combinação de stores de player e enemies |
| `terminal` / `log` | `Terminal` e `LogContainer` |
| `map` / `section` | `currentMap` e `currentMapSection` |

## 4. GameObject e componentes

A arquitetura é baseada em composição. Uma entidade não precisa herdar uma única classe enorme; ela pode receber os componentes necessários.

```ts
const player = new GameObject("player")
  .add(new PlayerTag())
  .add(new HealthComponent(10));
```

Internamente, [src/engine/core/go-c.ts](src/engine/core/go-c.ts) mantém componentes em um `Map`:

```ts
player.get("health");
player.get("player");
```

Um inimigo pode ter:

```ts
const snake = new GameObject("snake-1")
  .add(new EnemyTag())
  .add(new HealthComponent(8));
```

### Por que o sistema usa componentes

O sistema de combate não precisa saber se o alvo é um jogador ou um inimigo para alterar vida. Ele apenas exige o componente:

```ts
resolveAttack(attacker: GameObject, defender: GameObject<"health">)
```

Isso permite que jogador, inimigo, chefe ou futuramente armadilha tenham vida sem reutilizar herança complicada.

### World

`World` é o registro central das entidades da batalha:

```ts
world.spawn(player);
world.spawn(snake);

world.get("snake-1");
world.getAll();
world.query("enemy");
world.destroy("snake-1");
world.flush();
```

Uma remoção não deve alterar o array durante a consulta. Por isso `destroy()` registra o ID em `pendingRemovals`, e `flush()` remove todos ao fim da etapa segura.

Exemplo de ciclo:

```ts
const enemies = world.query("enemy");
for (const enemy of enemies) {
  if (enemy.get("health")?.get().current === 0) {
    world.destroy(enemy.id);
  }
}
world.flush();
```

Na nova arquitetura, `pendingRemovals` pode ser executado ao término de uma ação ou de um turno.

## 5. Criação de entidades

[src/engine/factories/createEntity.ts](src/engine/factories/createEntity.ts) cria o jogador e os inimigos a partir de dados.

### Jogador

```ts
const player = createPlayer();

state.world.spawn(player);
state.entities.set("player", player);
```

O jogador atual começa com vida máxima igual a 10 nesta implementação de teste.

### Inimigo

```ts
const snake = createEnemy(state, "snake");
state.world.spawn(snake);
state.entities.set(snake.id, snake);

engine.events.emit({
  type: "entitySpawned",
  entityId: snake.id,
});
```

O ID é único por tipo:

```text
snake-1
snake-2
goblin-1
goblin-2
```

A geração usa `state.entityCount` para incrementar o contador acumulado de cada chave.

Na migração, `createEnemy()` deve receber também dados escalados de nível, correspondentes à lógica atual de `BattleManager.createEntityObj()`.

## 6. RNG determinístico

[src/engine/rules/rng.ts](src/engine/rules/rng.ts) transforma uma seed inteira em uma sequência de valores entre `0` e `1`:

```ts
const rng = createRng(seed).rng;
random({ rng });
```

Nota: `createRng()` atualmente devolve o número recebido. A evolução prevista é possuir um objeto com estado mutável explícito.

### Aplicação prática

O RNG deve ser usado para:

- Acerto e esquiva.
- Escolha de críticos.
- Dano aleatório entre mínimo e máximo.
- Geração de mapas.
- Sorteio de eventos.
- Sorteio de inimigos e loot.
- Repetibilidade de saves e replays.

Exemplo futuro:

```ts
const roll = random(state);

if (roll <= hitChance) {
  const damage = minDamage + Math.floor(random(state) * (maxDamage - minDamage + 1));
}
```

O RNG não deve ser inicializado dentro de `CombatSystem` ou dentro de um clique React. Ele deve pertencer ao `GameState`, pois toda ação adiciona ao mesmo fluxo determinístico da partida.

## 7. Ações

Uma ação representa uma intenção do jogador, não uma alteração direta da tela.

[src/engine/actions/types.ts](src/engine/actions/types.ts) contém, atualmente:

```ts
export type Action =
  | { type: "attack"; targetId: ObjectID };
```

Um formato esperado para a engine completa seria:

```ts
export type Action =
  | { type: "attack"; targetId: ObjectID }
  | { type: "useItem"; itemId: string; targetId?: ObjectID }
  | { type: "useSkill"; skillId: string; targetId?: ObjectID }
  | { type: "move"; destination: MapPosition }
  | { type: "endTurn" }
  | { type: "wait" };
```

### Exemplo do fluxo no React

Atualmente, [src/components/sections/ActionSection.jsx](src/components/sections/ActionSection.jsx) executa diretamente:

```jsx
playerActions.getCurrent().attack(
  enemiesActions.getCurrent(game.getCurrent().target)
);
```

Depois da integração:

```tsx
dispatch({
  type: "attack",
  targetId: `enemy-${game.getCurrent().target}`,
});
```

O componente deixa de calcular a vitória, o dano e o turno. Ele apenas envia a intenção e reage aos eventos.

### Validação

[src/engine/actions/validate.ts](src/engine/actions/validate.ts) deve responder se uma ação pode ser iniciada:

```ts
export function validate(state: GameState, action: Action):
  ValidationResult {
  if (state.phase !== "playerTurn") {
    return { valid: false, message: "Not your turn" };
  }

  if (action.type === "attack") {
    if (!state.world.get(action.targetId)) {
      return { valid: false, message: "Target not found" };
    }
  }

  return { valid: true };
}
```

A validação deve bloquear:

- Ataque fora do turno do jogador.
- Ataque sem alvo.
- Alvo inexistente.
- Alvo morto.
- Uso de item sem quantidade disponível.
- Movimento para posição bloqueada.
- Uso de mana insuficiente.
- Ações depois de `gameOver`.

Validação não é o mesmo que resultado de combate. Por exemplo, acertar ou errar é resultado da ação; o alvo morto pode ser resultado posterior.

## 8. `GameEngine.dispatch`

[src/engine/GameEngine.ts](src/engine/GameEngine.ts) é o ponto de entrada:

```ts
dispatch(action: Action): boolean {
  const result = validate(this.state, action);

  if (!result.valid) {
    this.events.emit({
      type: "actionRejected",
      reason: result,
    });
    return false;
  }

  return this.execute(action);
}
```

O fluxo recomendado é:

1. Validar a ação.
2. Emitir rejeição se inválida.
3. Executar o handler ou sistema.
4. Emitir eventos de resultado.
5. Avançar turno quando necessário.
6. Remover entidades destruídas.
7. Verificar condição de vitória ou derrota.

Exemplo:

```ts
switch (action.type) {
  case "attack":
    attackHandler(this.ctx, action);
    break;
  case "useItem":
    useItemHandler(this.ctx, action);
    break;
  case "endTurn":
    this.ctx.turns.endPlayerTurn();
    break;
}

this.state.world.flush();
this.checkBattleEnd();
```

`dispatch()` deve sempre ser síncrono na determinação das regras. Efeitos visuais ou animações podem continuar assíncronos no React.

## 9. Sistemas

Os sistemas executam regras específicas e não devem conhecer JSX.

### CombatSystem

[src/engine/systems/CombatSystem.ts](src/engine/systems/CombatSystem.ts) será responsável por:

- Escolher alvo.
- Calcular acerto.
- Calcular crítico.
- Aplicar dano.
- Aplicar redução.
- Atualizar vida.
- Emitir eventos.
- Registrar mortes.

Exemplo de implementação:

```ts
resolveAttack(
  attacker: GameObject,
  defender: GameObject<"health">
): void {
  const health = defender.get("health");
  if (!health) return;

  const damage = this.calculateDamage(attacker, defender);
  const remaining = health.reduce(damage);

  this.events.emit({
    type: "damageDealt",
    attackerId: attacker.id,
    defenderId: defender.id,
    damage,
  });

  if (remaining === 0) {
    this.events.emit({
      type: "entityDied",
      entityId: defender.id,
    });
  }
}
```

Esse comportamento substitui gradualmente partes de `Entity.attack()`, `takeDamage()` e `calcDamageReduction()` em [src/utils/entities.ts](src/utils/entities.ts).

### TurnSystem

O sistema previsto é responsável pelo ciclo:

```text
playerTurn
  -> action
  -> endPlayerTurn
  -> enemyTurn
  -> enemy 1
  -> enemy 2
  -> enemy 3
  -> endEnemyTurn
  -> playerTurn
```

Exemplo de API:

```ts
turnSystem.endPlayerTurn();
turnSystem.startEnemyTurn();
turnSystem.endEnemyTurn();
```

### MovementSystem

Deve determinar se o jogador pode alcançar uma posição e atualizar o mapa ou o contexto de combate.

### AISystem

Deve decidir a ação dos inimigos usando o estado atual. Hoje, essa responsabilidade existe em `Enemy.handleTurn()` em [src/utils/entities.ts](src/utils/entities.ts).

## 10. Eventos

O `EventBus` permite que diferentes partes da aplicação observem mudanças sem ficarem acopladas à engine.

Exemplo de assinatura:

```ts
engine.events.on("damageDealt", (event) => {
  console.log(event.defenderId, event.damage);
});

engine.events.onAny((event) => {
  state.log.push(event.type);
});

const unsubscribe = engine.events.on("entityDied", handler);
unsubscribe();
```

### Eventos iniciais

```ts
export type GameEvent =
  | { type: "actionRejected"; reason: ValidationResult }
  | { type: "entitySpawned"; entityId: ObjectID };
```

### Eventos completos previstos

```ts
export type GameEvent =
  | { type: "actionRejected"; reason: ValidationResult }
  | { type: "entitySpawned"; entityId: ObjectID }
  | { type: "entityDied"; entityId: ObjectID }
  | { type: "damageDealt"; attackerId: ObjectID; defenderId: ObjectID; damage: number }
  | { type: "itemUsed"; entityId: ObjectID; itemId: string }
  | { type: "turnStarted"; phase: GamePhase }
  | { type: "turnEnded"; phase: GamePhase }
  | { type: "battleWon" }
  | { type: "gameOver" };
```

No React, os eventos devem ser consumidos por um adapter. A sugestão é assinar uma vez no hook ou provider da engine e atualizar stores:

```ts
useEffect(() => {
  const unsubscribeDamage = engine.events.on("damageDealt", (event) => {
    syncDamageToZustand(event);
  });

  const unsubscribeDied = engine.events.on("entityDied", (event) => {
    syncEntityDeathToZustand(event);
  });

  return () => {
    unsubscribeDamage();
    unsubscribeDied();
  };
}, [engine]);
```

Os componentes não devem assinar eventos sem limpeza. Caso contrário, a assinatura é duplicada a cada render e o mesmo efeito pode executar várias vezes.

## 11. Integração com React e Zustand

Já existe um ponto inicial em [src/store/useGameStore.ts](src/store/useGameStore.ts):

```ts
export const useGameStore = create<GameStore>((set, get) => ({
  engine: new GameEngine(123456789),
  dispatch: (a) => get().engine.dispatch(a),
}));
```

Esse store é separado de [src/stores/gameStore.ts](src/stores/gameStore.ts), que continua representando o estado antigo.

### Regra de integração recomendada

```text
engine = regra autoritativa
Zustand = snapshot reativo usado pela interface
```

Durante a migração, a sincronização pode existir em uma camada de adapter:

```ts
engine.events.on("damageDealt", ({ defenderId, damage }) => {
  // Traduzir o ID da engine para a entidade Zustand existente.
  enemiesStore.update(Number(defenderId.split("-")[1]), {
    "stats.health": (current) => current - damage,
  });
});
```

Quando a migração terminar, a engine pode se tornar a única fonte da vida, turno e entidades:

```ts
const engine = useEngineStore((store) => store.engine);
const health = useEngineStore(
  (store) => store.engine.state.world.get("player")?.get("health")?.get().current
);
```

Esse caminho evita duas fontes de verdade simultâneas.

## 12. Fluxo atual da batalha

O fluxo atual está distribuído entre React, stores e classes de entidade.

```text
MapScreen
  -> clique em EventBadge
  -> atualiza eventData.event
  -> navigate(badge.path)
  -> BattleEvent carrega recursos
  -> BattleManager cria e registra inimigos
  -> turno começa no BattleManager/useTurnLogic
  -> ActionSection executa player.attack()
  -> Enemy.takeDamage()
  -> BattleManager detecta morte dos inimigos
  -> finishEvent()
  -> passEvents()
  -> volta para MapScreen
```

### Correspondências

| Responsabilidade atual | Nova responsável |
| --- | --- |
| `BattleManager` observa estado e cria inimigos | `GameEngine` inicializa batalha e `EntitySpawner` registra entidades |
| `ActionSection.doAttack()` calcula ação | handler de ação + `CombatSystem` |
| `Player.attack()` altera o jogo | `resolveAttack()` |
| `createTurnLogic()` controla recursivamente inimigos | `TurnSystem` |
| `Enemy.handleTurn()` escolhe ação | `AISystem` |
| `game.currentTurn` controla fases | `GameState.phase` |
| `game.target` controla alvo | `Action.targetId` |
| `Terminal` mostra mensagens | eventos + `GameState.terminal` |

## 13. Aplicação em componentes existentes

### `ActionSection`

Deve chamar `dispatch()`:

```tsx
const doAttack = () => {
  const targetId = `enemy-${game.getCurrent().target}`;

  dispatch({
    type: "attack",
    targetId,
  });
};
```

Depois de `dispatch()`, o componente não deve calcular:

- dano;
- crítico;
- experiência;
- vida;
- morte;
- troca de turno.

Essas responsabilidades passam para engine e eventos.

### `Entity`

Atualmente este componente procura vida no store antigo:

```jsx
entity?.stats?.health
```

Na migração, o componente pode ler um snapshot compatível:

```tsx
const health = engine.state.world
  .get(entityId === 0 ? "player" : `enemy-${entityId}`)
  ?.get("health")
  ?.get();
```

O componente continua responsável apenas por:

- selecionar alvo;
- tocar animação;
- renderizar barra de vida;
- exibir mensagens flutuantes.

### `PlayerHUD`

O HUD [src/components/ui/PlayerHUD.jsx](src/components/ui/PlayerHUD.jsx) deve continuar desenhando estado, mas sem alterar a partida.

```text
engine.state.phase -> texto do turno
healthComponent -> HP
actionsLeft -> ações restantes
status components -> efeitos ativos
```

Se o estado antigo continuar temporariamente, o HUD pode receber um adaptador Zustand derivado da engine.

### `Terminal`

O terminal deve observar eventos ou um array de mensagens da engine:

```ts
engine.events.on("damageDealt", (event) => {
  engine.state.terminal.push(
    `${event.attackerId} deu ${event.damage} de dano em ${event.defenderId}`
  );
});
```

Evite manter mensagens como responsabilidade de `ActionSection`.

### `MapScreen` e `MapSection`

O mapa gera seções em [src/logic/mapLogic.ts](src/logic/mapLogic.ts). Na engine, a geração pode continuar separada enquanto não houver sistema de mapa.

O estado recomendado é:

```ts
GameState.map
GameState.section
World contém entidades da batalha
```

Ao clicar em `EventBadge`:

```text
EventBadge
  -> valida eventsEnabled
  -> registra eventData.event
  -> navega para /battle
```

Na engine, o clique pode virar uma ação:

```ts
{ type: "enterEvent"; eventId: badge.eventId }
```

### `BattleManager`

[src/managers/BattleManager.tsx](src/managers/BattleManager.tsx) deve diminuir suas responsabilidades com o tempo.

Hoje ele cria entidades, muda turnos e detecta vitória. Futuramente, ele pode apenas:

- assinar eventos da engine;
- sincronizar snapshots para stores antigos;
- iniciar a música;
- preparar a página;
- limpar assinaturas ao sair da tela.

A criação real dos inimigos deve ficar no `EventHandler` ou em um `BattleSystem`.

### `MapManager`

[src/managers/MapManager.tsx](src/managers/MapManager.tsx) pode ouvir `eventFinished` e `regionCompleted`, em vez de observar manualmente `lastEvent.isFinished`.

Fluxo previsto:

```text
entityDied
  -> BattleSystem verifica todos mortos
  -> battleWon
  -> Engine marca evento
  -> MapManager cria próxima região
  -> EventBus emit "regionAdvanced"
```

## 14. Aplicação no sistema atual de turnos

`createTurnLogic()` faz:

```text
handlePlayerTurn
  -> define specificEntityTurn
  -> reseta actionsLeft

handleEnemiesTurn
  -> executa o inimigo atual
  -> aguarda animação
  -> chama o próximo inimigo
  -> volta para player
```

O `TurnSystem` deve executar o mesmo fluxo sem depender de React:

```ts
class TurnSystem {
  endPlayerTurn(): void {
    state.phase = "enemyTurn";
    events.emit({ type: "turnStarted", phase: state.phase });
  }

  async startEnemyTurns(): Promise<void> {
    for (const enemyId of enemyIds) {
      const enemy = state.world.get(enemyId);
      ai.chooseAction(state, enemy);
    }
  }

  endEnemyTurn(): void {
    state.phase = "playerTurn";
    events.emit({ type: "turnStarted", phase: state.phase });
  }
}
```

O sistema não deve usar `setTimeout()` como mecanismo central das regras. Animações podem esperar no adaptador React, enquanto o estado da engine segue uma máquina de estados determinística.

## 15. Migração recomendada

### Etapa 1: estabilizar contratos

- Corrigir os imports quebrados entre engine, ECS e stores.
- Garantir que `Action` e `ValidationResult` tenham tipos consistentes.
- Fazer `actionRejected.reason` usar `string` ou `ValidationResult`, mas não os dois incorretamente.
- Publicar tipos completos de todos os eventos.

### Etapa 2: completar o combate

- Implementar `CombatSystem`.
- Criar handlers de `attack`.
- Popular `World` e `state.entities`.
- Emitir `damageDealt`, `entityDied` e `battleWon`.

### Etapa 3: criar TurnSystem

- Tirar a troca de turno de `BattleManager` e `createTurnLogic()`.
- Implementar início e fim dos turnos.
- Manter a animação no React.

### Etapa 4: adicionar AISystem

- Migrar `Enemy.handleTurn()` para regras puras.
- Despachar ações em vez de chamar `attack()` diretamente.

### Etapa 5: adaptar componentes

- `ActionSection` chama `dispatch()`.
- `Entity` lê snapshots da engine.
- `PlayerHUD` e `Terminal` passam a reagir aos eventos.
- `BattleManager` vira apenas coordenador visual global.

### Etapa 6: migrar mapa e eventos

- Transformar `passEvents()` e `finishEvent()` em ações ou handlers.
- Criar eventos `eventEntered`, `eventFinished` e `regionAdvanced`.
- Manter `MapScreen` como apresentação.

### Etapa 7: remover duplicação

Quando toda ação tiver sido migrada:

- retirar cálculos de dano dos stores/classes antigas;
- retirar troca de turnos dos managers;
- preservar apenas uma fonte autoritativa;
- converter saves antigos e saves da engine.

## 16. Exemplo completo de ataque

### Contrato

```ts
dispatch({
  type: "attack",
  targetId: "snake-1",
});
```

### Execução

```text
1. validate()
   -> fase playerTurn
   -> alvo existe

2. AttackHandler
   -> obtém jogador
   -> obtém alvo
   -> chama CombatSystem.resolveAttack()

3. CombatSystem
   -> calcula chance
   -> calcula crítico
   -> calcula dano
   -> obtém HealthComponent do alvo
   -> reduz vida

4. Eventos
   -> attackResolved
   -> damageDealt
   -> entityDied, se necessário

5. TurnSystem
   -> decrementa ações do jogador
   -> termina turno se actionsLeft = 0

6. React adapter
   -> atualiza HealthBar
   -> executa animação
   -> mostra dano no Terminal
   -> atualiza Actions

7. BattleSystem
   -> verifica todos os inimigos
   -> emit battleWon
```

### Resultado de evento

```ts
{
  type: "damageDealt",
  attackerId: "player",
  defenderId: "snake-1",
  damage: 7,
  critical: true,
}
```

### Atualização visual

```text
PlayerHUD: Actions 2 -> 1
Entity(snake-1): vida -7
Terminal: "You landed a critical hit! dealing 7 points of damage!"
Entity(snake-1): classe hit
```

## 17. Exemplo completo de fim de turno

```ts
dispatch({ type: "endTurn" });
```

```text
1. Valida que o turno é playerTurn.
2. GameState.phase vira enemyTurn.
3. Emite turnStarted("enemyTurn").
4. AISystem percorre os inimigos vivos.
5. Cada inimigo despacha uma ação interna de ataque.
6. CombatSystem resolve ataques ao jogador.
7. Se o jogador morrer, emite gameOver.
8. Caso contrário, TurnSystem volta para playerTurn.
9. Emite turnStarted("playerTurn").
10. O React reseta o contador de ações do jogador.
```

O mesmo princípio pode ser usado com turnos especiais, status, efeitos e habilidades.

## 18. Exemplo de status

O sistema atual possui status em [src/hooks/game/useStatusLogic.ts](src/hooks/game/useStatusLogic.ts). Na engine, um status pode virar componente ou sistema próprio.

```ts
class StatusComponent extends Component {
  readonly kind = "status";

  statuses: Map<string, StatusInstance>;
}
```

Na virada do turno:

```text
StatusSystem.tick(entity)
  -> diminui duração
  -> aplica dano/cura
  -> remove status expirado
  -> emite statusApplied/statusExpired
```

Exemplo:

```text
Poison:
  duração 3
  rodada 1 -> causa 2 dano
  rodada 2 -> causa 2 dano
  rodada 3 -> causa 2 dano
  -> remove Poison
```

`PlayerHUD` continua recebendo os status para renderizar os badges.

## 19. Exemplo de inventário e item

Ação:

```ts
dispatch({
  type: "useItem",
  itemId: "health_potion",
  targetId: "player",
});
```

Fluxo:

```text
1. valida que o item existe e possui quantidade.
2. valida que o alvo possui HealthComponent.
3. remove uma unidade do inventário.
4. chama health.increase(10).
5. emit itemUsed.
6. emit healthChanged.
7. decide se consumir uma ação do turno.
```

`InventorySection` e `TestingScreen` continuam responsáveis pelos cliques e pela apresentação, mas não pela mudança direta de vida ou quantidade do inventário.

## 20. Salvamento e carga

`GameState.save` deve guardar dados serializáveis da engine:

```ts
type EngineSave = {
  seed: number;
  rngState: number;
  phase: GamePhase;
  map: string | null;
  section: number | null;
  entities: Array<{
    id: string;
    components: Record<string, unknown>;
  }>;
};
```

O save não deve tentar salvar referências de classes ou componentes com métodos.

O formato precisa de conversores:

```text
EntitySave -> createEntity()
ComponentSave -> add(component)
```

Para compatibilidade, o sistema atual pode primeiro transformar saves antigos em estado inicial da engine e depois usar o novo formato nos próximos saves.

## 21. Ordem de inicialização sugerida

Ao montar uma nova partida:

```text
1. criar RNG a partir da seed
2. criar GameState
3. criar sistemas
4. criar GameEngine
5. criar jogador
6. registrar jogador no World
7. gerar mapa inicial
8. selecionar região
9. gerar primeira seção
10. habilitar primeiro evento
11. registrar listeners React
12. aguardar navegação do usuário
```

Ao entrar em batalha:

```text
1. obter evento selecionado
2. carregar inimigos do evento
3. criar cada GameObject
4. registrar no World
5. emitir entitySpawned
6. carregar recursos React
7. começar phase "playerTurn"
8. sincronizar HUD
```

## 22. Divisão de responsabilidades

### Engine

- Estado da partida.
- Regras determinísticas.
- Validação.
- Sequência de turnos.
- Eventos.
- RNG.
- Mapa e combate puros.

### React

- Renderização.
- Navegação.
- Animações.
- Captura de clique e teclado.
- Loading de assets.
- Músicas e sons.
- Layout e CSS.

### Zustand

- Snapshot reativo para a UI.
- Persistência temporária dos stores antigos.
- Adaptação gradual durante a migração.
- Não deve conter regra autoritativa depois da migração completa.

### Managers

- Somente efeitos globais.
- Sincronização entre engine e sistema antigo.
- Música e áudio.
- Navegação causada por eventos.
- Limpeza de assinaturas.

### Hooks

- Lógica dependente de React.
- Assinar eventos.
- Traduzir estado da engine para componentes.
- Executar efeitos derivados.

## 23. Pontos que precisam ser corrigidos antes da integração

Os arquivos novos da engine ainda apresentam inconsistências que devem ser resolvidas:

1. `CombatSystem.ts` importa `@/engineECS/models/types` em vez de `@/engine/core/types`.
2. `validate()` retorna `ValidationResult`, mas `GameEvent.actionRejected.reason` está definido com esse tipo.
3. `GameEngine.dispatch()` chama `validate()`, mas no código atual um objeto pode ser usado incorretamente como string.
4. `CombatSystem.resolveAttack()` está vazio.
5. A engine não cria o jogador nem os inimigos no construtor ainda.
6. Não existem handlers para `move`, `attack` e `useItem`.
7. `TurnSystem`, `MovementSystem` e `AISystem` estão comentados.
8. Há dois stores chamados `GameStore` em diretórios diferentes; o conceito novo precisa definir qual será autoritativo.
9. A estrutura atual usa IDs antigos como números, enquanto a engine usa `ObjectID` como string.
10. `random()` recebe uma forma diferente de RNG em relação às classes antigas de entidade.

Esses pontos não devem ser escondidos por fallback visual. O ideal é corrigir o contrato primeiro e só então integrar cada tela.

## 24. Checklist para uma nova feature

Antes de implementar uma feature na engine, responda:

- A ação está definida em `actions/types.ts`?
- Ela pode ser validada antes de alterar estado?
- Qual componente ou sistema é responsável pela mudança?
- A mudança deve consumir uma ação do turno?
- Que eventos são emitidos?
- Existe efeito de animação no React?
- É necessário salvar ou carregar esse estado?
- Qual condição de vitória ou derrota pode mudar?
- Como o componente será sincronizado sem duplicar a regra?

Exemplo:

```text
Feature: poção de vida

Action: useItem
Validação: item existe, alvo vivo, HealthComponent disponível
Sistema: InventorySystem + HealthSystem
Eventos: itemUsed, healthChanged
UI: atualizar PlayerHUD
Turno: consumir ação
Save: quantidade do inventário e vida
```

## 25. Conclusão

A nova engine deve funcionar como uma máquina de estados independente de React:

- React envia ações.
- `GameEngine` valida e executa.
- `World` mantém entidades.
- componentes armazenam dados especializados.
- sistemas aplicam regras.
- eventos notificam mudanças.
- managers e hooks sincronizam a interface.
- os componentes continuam responsáveis pela apresentação.

O avanço mais seguro é migrar uma única regra por vez. Primeiro combate e turno; depois IA e status; depois inventário, mapa e saves.
