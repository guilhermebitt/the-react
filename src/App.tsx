// COLLAPSE ALL: CONTROL + K + CONTROL + 0
// COLLAPSE CLASSES: CONTROL + K + CONTROL + 1
// COLLAPSE METHODS: CONTROL + K + CONTROL + 2
// UNCOLLAPSE ALL: CONTROL+ K + CONTROL + J

/*
feat: uma nova funcionalidade
👉 Ex: feat(game): adiciona sistema de inventário

fix: correção de bug
👉 Ex: fix(ui): corrige alinhamento do botão

docs: mudanças apenas na documentação
👉 Ex: docs(readme): adiciona instruções de instalação

style: mudanças de formatação, sem alterar lógica
👉 Ex: style(css): aplica padrão de indentação

refactor: mudanças internas no código que não alteram comportamento
👉 Ex: refactor(api): simplifica função de busca

perf: melhoria de performance
👉 Ex: perf(render): otimiza renderização dos sprites

test: adição ou modificação de testes
👉 Ex: test(user): adiciona testes para cadastro

chore: tarefas de manutenção, dependências, configs, etc.
👉 Ex: chore(deps): atualiza eslint para v9
*/

// Dependencies
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useLocalStorage } from "usehooks-ts";

// Components
import LogContainer from "./components/game/LogContainer";
import BestiaryContainer from "./components/game/BestiaryContainer";

// Managers
import { AudioManager, BattleManager, PlayerManager, MapManager } from "@/managers";

// Screens
import Menu from "./screens/Menu";
import Settings from "./screens/Settings";
import MapScreen from "./screens/MapScreen";
import BattleEvent from "./screens/BattleEvent";
import Saves from "./screens/Saves";
import DeathScreen from "./screens/DeathScreen";
import Credits from "./screens/Credits";
import TestingScreen from "./screens/TestingScreen";

// Stores
import { useUIStore } from "@/stores/uiStore";

// Stylesheet
import "@/assets/css/App.css";

function App() {
    return (
        <BrowserRouter>
            <Managers />
            <Logics />
            <AppRoutes />
        </BrowserRouter>
    );
}

function AppRoutes() {
    const navigate = useNavigate();
    const location = useLocation();
    const [, setLastScreen] = useLocalStorage("lastScreen", "/");

    const showLog = useUIStore(s => s.data.showLog);
    const showBestiary = useUIStore(s => s.data.showBestiary);

    // Keeping the last route
    const prevLocationRef = useRef(location.pathname);

    // change the lastScreen after going to another page
    useEffect(() => {
        setLastScreen(prevLocationRef.current);
        prevLocationRef.current = location.pathname;
    }, [location]);

    // when the user refreshes the page, the game back to /menu
    useEffect(() => {
        if (location.pathname !== "/menu" && location.pathname !== "/") {
            //navigate("/menu", { replace: true });
            navigate("/menu", { replace: true });
        }
    }, []);

    return (
        <>
            <Routes>
                {/* Menus */}
                <Route path="/menu" element={<Menu />} />
                <Route path="/saves" element={<Saves />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/credits" element={<Credits />} />

                {/* Game Screens */}
                <Route path="/mapscreen" element={<MapScreen />} />
                <Route path="/deathscreen" element={<DeathScreen />} />

                {/* Event Screens */}
                <Route path="/battle/*" element={<BattleEvent />} />

                {/* Testing New Features */}
                <Route path="/test" element={<TestingScreen />} />

                {/* In Case of Page Not Found */}
                <Route path="*" element={<Menu />} />
            </Routes>

            {showLog && <LogContainer />}
            {showBestiary && <BestiaryContainer />}
        </>
    );
}

// Game Managers
function Managers() {
    return (
        <>
            <AudioManager />
            <PlayerManager />
            <MapManager />
            <BattleManager />
        </>
    );
}

// Game Logics
function Logics() {
    return (
        <>

        </>
    )
}

// Export
export default App;
