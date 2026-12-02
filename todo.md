# TODO List

## Features
- [ ] Sistema de looting
- [x] Sistema de nível
- [ ] Sistema de inventário (será complicado)
- [x] Sistema de geração de mapas e eventos aleatórios

## Fixes
- [x] Background não ta sendo passado na função de loading
- [x] Arrumar a mensagem de dano (critico não tá vermelho)

## Addons / Improvements
- [ ] Mudar taxa de spawn de entidade sobe as camadas do mapa
- [ ] Notificação em "Perks" quando upar de nivel
- [ ] Animação de espada no player
- [ ] Player fica com a skin machucada conforme leva dano
- [ ] Tela de confirmação para o "clear all data" no menu principal
- [x] Sistema de geração de inimigos
- [ ] Mais sons para efeitos como clicar em botão, mudar de tela, etc
- [ ] MELHORAR animação de troca de tela (não é importante agora)
- [ ] Adicionar uma tela de "Page Not Found"
- [x] Nível do inimigo altera seus status
- [ ] Espada (badge) quebrar quando passar o evento
- [x] Melhor componetização do confirm dialog
- [ ] Novo sistema de "iniciativa" para as entidades
- [ ] Converter todos os arquivos para .tsx ou .ts (pode ser feito aos poucos)
- [ ] Adicionar Kobold

## Filosofia do The
Nível: garante uma progressão estável (vida, ataque, defesa e um pouco de mana).
Equipamentos: são a principal fonte de aumento de atributos.
Perks: mudam a forma de jogar, não apenas aumentam números.

## Engine Migration
Stores que provavelmente sumem
src/store/useGameStore.ts
Store antigo da engine em src/store/. Pode ser substituído por src/stores/engineStore.ts, que expõe apenas engine e dispatch, sem duplicar estado da partida.

src/stores/gameStore.ts
Concentra turno, mapa e estado atual em Zustand. A engine passa a guardar isso em GameState; o Zustand pode manter apenas uma UIStore derivada.

src/stores/playerStore.ts
Evolui para entidades da engine. Vida, XP, nível e stats ficam em componentes da engine.

src/stores/enemiesStore.ts
A lista de inimigos passa a existir no World.query("enemy"), com os estados guardados em componentes.

src/stores/bestiaryStore.ts
Pode permanecer, mas como store de progresso/metajogo. Não precisa mais ouvir diretamente partidas antigas.

src/stores/inventoryStore.ts
Pode permanecer temporariamente, mas o inventário passa para sistemas/componentes da engine. A versão React pode virar apenas uma projeção visual.

src/stores/tickStore.ts
Pode desaparecer para regras; a engine deve controlar turnos independentemente de tick visual. Só animações ou temporizações permanecem no React.

src/stores/audiosStore.ts
Não é substituído pela engine. Pode permanecer como serviço audiovisual.

Managers que podem mudar
src/managers/BattleManager.tsx
Some como coordenador de regras. TurnSystem, CombatSystem, AISystem e BattleSystem substituem seus cálculos. O manager restante fica restrito a música e sincronização visual.

src/managers/PlayerManager.tsx
Substituído pelas regras de vida, XP, level-up e perks da engine. Um bridge pode somente sincronizar eventos antigos durante a migração.

src/managers/MapManager.tsx
Substituído por MapSystem/handlers de evento. Pode continuar como adapter de eventos como regionAdvanced.

src/managers/AudioManager.tsx
Não some. Passa a assinar eventos da engine e controlar o audiosStore.

src/managers/index.ts
Pode continuar para exportações ou desaparecer se os managers forem montados diretamente.

Lógicas antigas
src/logic/turnLogic.ts
Substituído por TurnSystem.

src/logic/eventsLogic.ts
Substituído por handlers de eventos e EventSystem.

src/logic/mapLogic.ts
Substituído por MapSystem/geradores puros dentro de engine/systems ou engine/rules.

src/hooks/useLogic.ts
Pode desaparecer. Ele atualmente reúne lógicas antigas de turno, mapa e evento.

src/hooks/game/useStatusLogic.ts
Substituído por StatusSystem e componentes de status.

src/hooks/game/usePerkLogic.ts
Substituído por componentes de perk, PerkSystem ou handlers de ativação.

Entidades antigas
src/utils/entities.ts
Não precisa desaparecer inteiro, mas Entity, Player e Enemy podem ser substituídos pelos GameObject e componentes da engine.

src/utils/stateUpdater.ts
Pode continuar em stores de UI ou desaparecer depois da migração dos stores Zustand.

Outros arquivos afetados
src/App.tsx
Deixa de montar BattleManager, PlayerManager e MapManager depois da migração. Continua montando o bridge, bridge de UI e AudioManager.

src/App2.tsx
É um protótipo do novo fluxo e pode desaparecer após usar o App.tsx novo ou permanecer como ambiente de testes.

src/screens/TestingScreen.tsx
Pode continuar para testar comandos da engine.

src/components/sections/ActionSection.jsx
Deixa de calcular ataque, dano e turno. Passa apenas a chamar engine.dispatch({ type: "attack" }).

src/logic/index.ts
Pode desaparecer junto com useLogic.

Arquivos que devem permanecer
src/stores/uiStore.ts
src/stores/audiosStore.ts
src/managers/AudioManager.tsx
src/screens/*
src/components/*
src/hooks/useSaveManager.js
src/engine/*

## Engine Filosofy
Diretórios principais
engine/
Contém toda a lógica independente da interface da nova engine.

engine/actions/
Define ações enviadas à engine e validações antes da execução.

engine/components/
Componentes ECS armazenados pelos GameObject. Hoje há componentes de vida e tags.

engine/core/
Classes fundamentais: GameState, World, GameObject e Component.

engine/data/
Dados específicos da engine, como atributos e configurações de inimigos.

engine/events/
Tipos de eventos e EventBus, responsável por avisar mudanças aos adapters React.

engine/factories/
Funções que criam entidades configuradas, como jogador e inimigos.

engine/rules/
Regras puras e cálculos reutilizáveis, como dificuldade e RNG.

engine/systems/
Sistemas que processam uma área do jogo, como combate ou turnos.

engine/handlers/
Diretório previsto para coordenar ações específicas. Não é essencial começar agora.

Arquivos principais
engine/GameEngine.ts
Ponto central da engine. Inicializa estado e sistemas, valida ações e encaminha handlers.

engine/core/types.ts
Define GameState, fase da partida, estado persistível e tipos principais.

engine/core/go-c.ts
Implementa Component, GameObject e World.

engine/actions/types.ts
Declara todas as ações que podem ser enviadas pelo React.

engine/actions/validate.ts
Verifica se uma ação é válida antes de alterar o estado.

engine/events/EventBus.ts
Permite assinar eventos e emitir fatos ocorridos na partida.

engine/events/types.ts
Declara os eventos disponíveis, como dano, morte e rejeição de ação.

engine/factories/createEntity.ts
Cria GameObject de jogador e inimigos por meio de componentes.

engine/rules/rng.ts
Implementa geração determinística de números aleatórios.

engine/rules/difficulty.ts
Define multiplicadores e regras de dificuldade.

engine/rules/rng.ts
Centraliza o gerador usado pela engine.

engine/systems/CombatSystem.ts
Resolve ataques, dano, acerto, crítico e efeitos relacionados.

engine/components/index.ts
Exporta os tipos de componentes disponíveis no ECS.

engine/components/tags/index.ts
Componentes que identificam entidades como jogador ou inimigo.

engine/components/stats/HealthComponent.ts
Guarda vida atual e máxima e fornece cura e dano.

engine/components/stats/index.ts
Exporta componentes relacionados a atributos.

engine/data/enemies.json
Dados base dos inimigos usados pelas fábricas.

engine/systems/index.ts
Exporta centralmente os sistemas disponíveis.

Arquivos futuros comuns
engine/systems/TurnSystem.ts
Controla fases e ordem dos turnos.

engine/systems/AISystem.ts
Decide ações dos inimigos.

engine/systems/MovementSystem.ts
Processa movimento e colisões.

engine/systems/StatusSystem.ts
Aplica queimadura, veneno e outros efeitos ao longo das rodadas.

engine/systems/InventorySystem.ts
Processa itens, equipamentos e consumo.

engine/systems/MapSystem.ts
Gera mapas, seções e eventos.

engine/handlers/*Handler.ts
Converte ações em chamadas dos sistemas apropriados.


## EventBus x EngineSelector
Use o EventBus diretamente quando:

existe um evento específico;
precisa reagir a um fato;
precisa executar efeito de som, animação ou navegação;
precisa transformar o payload em uma atualização local.
Use useEngineSelector quando:

o componente precisa mostrar dados derivados do estado;
os dados podem mudar por vários eventos;
você quer descolar o componente dos nomes dos eventos;
deseja re-render apenas quando o valor selecionado mudar.

Exemplo para HUD:
```
const health = useEngineSelector(
  (state) => state.world.get("player")?.get("health")?.get(),
  shallowEqual
);
```

Exemplo para terminal:
```
const gameLog = useEngineSelector(
  (state) => [...state.gameLog],
  shallowEqual
);
```

## Screens x Componentes
deve-se evitar de componentes reacts terem contato com a engine, quem deve ter contato com a engine são as Screens!