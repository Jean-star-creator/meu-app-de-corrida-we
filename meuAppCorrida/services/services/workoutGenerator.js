// meuAppCorrida/services/workoutGenerator.js

// Função auxiliar para formatar pace de segundos/km para "MM:SS"
const formatPace = (paceSecondsPerKm) => {
    const minutes = Math.floor(paceSecondsPerKm / 60);
    const seconds = Math.round(paceSecondsPerKm % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
};

// Calcula paces baseado no tempo objetivo da maratona
export const calculatePaces = (marathonGoalMinutes) => {
    // 42.195 km é a distância da maratona
    const marathonPaceSecondsPerKm = (marathonGoalMinutes * 60) / 42.195;

    // Ajustes percentuais para outros ritmos (ajuste conforme sua metodologia)
    const tempoRunPaceSecondsPerKm = marathonPaceSecondsPerKm * 0.95; // Ex: 5% mais rápido
    const intervalPaceSecondsPerKm = marathonPaceSecondsPerKm * 0.85; // Ex: 15% mais rápido
    const easyRunPaceSecondsPerKm = marathonPaceSecondsPerKm * 1.15; // Ex: 15% mais lento

    return {
        marathonPace: formatPace(marathonPaceSecondsPerKm),
        tempoRunPace: formatPace(tempoRunPaceSecondsPerKm),
        intervalPace: formatPace(intervalPaceSecondsPerKm),
        easyRunPace: formatPace(easyRunPaceSecondsPerKm),
        marathonPaceSecondsPerKm: marathonPaceSecondsPerKm // Para cálculos internos
    };
};

// Lógica para determinar a duração do treino longo de sábado, baseado na semana
const calculateLongRunDuration = (currentWeek) => {
    // Ajuste esta lógica conforme o plano de progressão que definimos.
    // Isso é um ESQUELETO. Você precisa preencher com sua lógica fase a fase.

    if (currentWeek <= 12) { // Fase de Base (até ~3 meses)
        // Começa com 80min, aumenta 5-10 min a cada 2 semanas. Máx ~110min na base
        return Math.min(80 + Math.floor((currentWeek - 1) / 2) * 10, 150); // Exemplo de progressão
    } else if (currentWeek <= 32) { // Fase de Construção (até ~8 meses)
        // Progressão para 2h30-2h45
        // Você pode ter semanas de pico e semanas de recuperação aqui
        return Math.min(150 + Math.floor((currentWeek - 12) / 2) * 15, 180); // Exemplo
    } else if (currentWeek <= 44) { // Fase de Pico (até ~11 meses, pré-taper)
        // Atinge o máximo de 2h45-3h00
        return Math.min(180 + Math.floor((currentWeek - 32) / 2) * 10, 180); // Max 3h
    } else { // Tapering (Polimento)
        if (currentWeek === 45) return 120; // 4 semanas antes
        if (currentWeek === 46) return 90;  // 3 semanas antes
        if (currentWeek === 47) return 60;  // 2 semanas antes
        if (currentWeek === 48) return 30;  // Semana da prova
    }
    return 60; // Padrão se não cair em nenhuma fase (pode ser ajustado)
};


// Função principal para gerar o treino do dia
export const generateDailyWorkout = (userProfile, date) => {
    const { marathonGoalTime, weeklyTrainingDays, lastCalculatedWeek } = userProfile;

    if (!marathonGoalTime) {
        return {
            type: "Configuração Pendente",
            description: "Por favor, configure seu tempo objetivo de maratona no perfil para gerar o plano."
        };
    }

    const paces = calculatePaces(marathonGoalTime);
    const dayOfWeek = date.getDay(); // 0: Dom, 1: Seg, ..., 6: Sáb
    const dayName = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][dayOfWeek];
    const currentWeek = lastCalculatedWeek || 1; // Assume semana 1 se não estiver definido

    // Se o dia não for um dia de treino de corrida
    if (!weeklyTrainingDays || !weeklyTrainingDays.includes(dayName)) {
        return {
            type: "Descanso da Corrida",
            description: "Dia de descanso de corrida ou treino de força."
        };
    }

    let workout = {};

    // --- Lógica detalhada do plano de treino por FASE e por DIA ---
    if (currentWeek <= 12) { // FASE 1: BASE E ADAPTAÇÃO
        if (dayName === "TUE") {
            workout = {
                type: "Tempo Run",
                durationMinutes: 40,
                description: `10 min aquecimento, 20 min em ${paces.tempoRunPace}/km, 10 min desaquecimento`,
                targetPaceKm: paces.tempoRunPace
            };
        } else if (dayName === "THU") {
            workout = {
                type: "Intervalado Curto",
                durationMinutes: 40,
                description: `10 min aquecimento, 5x (2 min forte com 1 min trote), 10 min desaquecimento`,
                targetPaceKm: paces.intervalPace
            };
        } else if (dayName === "SAT") {
            const longRunMins = calculateLongRunDuration(currentWeek);
            workout = {
                type: "Corrida Longa",
                durationMinutes: longRunMins,
                description: `${longRunMins} min de corrida leve e confortável`,
                targetPaceKm: paces.easyRunPace
            };
        }
        // Para outros dias de corrida na fase de base (ex: seg/qua)
        else {
            workout = {
                type: "Corrida Leve",
                durationMinutes: 40,
                description: `40 min de corrida leve a moderada`,
                targetPaceKm: paces.easyRunPace
            };
        }
    } else if (currentWeek <= 32) { // FASE 2: CONSTRUÇÃO E INTENSIDADE
        // Aqui você implementaria a lógica para treinos mais longos e intensos
        // com blocos de ritmo de maratona.
        // Exemplo:
        if (dayName === "TUE") {
            workout = {
                type: "Tempo Run Avançado",
                durationMinutes: 40,
                description: `10 min aquecimento, 25 min em ~${paces.tempoRunPace}/km (ou um pouco mais rápido que RM), 5 min desaquecimento`,
                targetPaceKm: paces.tempoRunPace // Ajustar o pace para esta fase
            };
        } else if (dayName === "THU") {
            workout = {
                type: "Intervalado Mais Longo",
                durationMinutes: 40,
                description: `10 min aquecimento, 4x (3 min forte com 2 min trote), 10 min desaquecimento`,
                targetPaceKm: paces.intervalPace
            };
        } else if (dayName === "SAT") {
            const longRunMins = calculateLongRunDuration(currentWeek);
            // Introduzir blocos de RM nos treinos longos
            const rmBlockDuration = Math.min(Math.floor(longRunMins / 3), 45); // Exemplo: 1/3 do longo, max 45min
            workout = {
                type: "Corrida Longa com RM",
                durationMinutes: longRunMins,
                description: `${longRunMins - rmBlockDuration} min leve + ${rmBlockDuration} min em ${paces.marathonPace}/km + resto leve`,
                targetPaceKm: paces.marathonPace
            };
        }
        else {
            workout = {
                type: "Corrida Moderada",
                durationMinutes: 40,
                description: `40 min de corrida moderada`,
                targetPaceKm: paces.easyRunPace
            };
        }
    } else if (currentWeek <= 44) { // FASE 3: PICO E POLIMENTO (Pré-Taper)
        // Aqui os treinos longos atingem o máximo e blocos de RM são maiores
        if (dayName === "TUE") {
            workout = {
                type: "Ritmo de Maratona (RM)",
                durationMinutes: 40,
                description: `10 min aquecimento, 25-30 min em ${paces.marathonPace}/km, 5-10 min desaquecimento`,
                targetPaceKm: paces.marathonPace
            };
        } else if (dayName === "THU") {
            workout = {
                type: "Intervalado de Manutenção",
                durationMinutes: 40,
                description: `10 min aquecimento, 3-4x (4 min forte com 2 min trote), 10 min desaquecimento`,
                targetPaceKm: paces.intervalPace
            };
        } else if (dayName === "SAT") {
            const longRunMins = calculateLongRunDuration(currentWeek);
            const rmBlockDuration = Math.min(Math.floor(longRunMins * 0.5), 90); // Ex: 50% do longo, max 90min
            workout = {
                type: "Corrida Longa de Pico com RM",
                durationMinutes: longRunMins,
                description: `${longRunMins - rmBlockDuration} min leve + ${rmBlockDuration} min em ${paces.marathonPace}/km + resto leve`,
                targetPaceKm: paces.marathonPace
            };
        }
        else {
            workout = {
                type: "Corrida Leve/Recuperação",
                durationMinutes: 40,
                description: `40 min de corrida leve`,
                targetPaceKm: paces.easyRunPace
            };
        }

    } else { // FASE 4: POLIMENTO (TAPERING)
        // Redução gradual de volume, mantendo algumas acelerações
        if (currentWeek === 45) { // 4 semanas antes
             workout = { type: "Corrida Longa Tapering", durationMinutes: 120, description: "2h00 de corrida leve com 30min em RM", targetPaceKm: paces.marathonPace };
        } else if (currentWeek === 46) { // 3 semanas antes
            if (dayName === "SAT") {
                workout = { type: "Corrida Longa Tapering", durationMinutes: 90, description: "1h30 de corrida leve", targetPaceKm: paces.easyRunPace };
            } else if (dayName === "TUE") {
                workout = { type: "Acelerações Curtas", durationMinutes: 30, description: "20 min leve + 3x (1 min em RM c/ 2 min trote)", targetPaceKm: paces.marathonPace };
            }
        } else if (currentWeek === 47) { // 2 semanas antes
            if (dayName === "SAT") {
                workout = { type: "Corrida Longa Tapering", durationMinutes: 60, description: "1h00 de corrida muito leve", targetPaceKm: paces.easyRunPace };
            } else if (dayName === "TUE") {
                workout = { type: "Acelerações Leves", durationMinutes: 25, description: "15 min leve + 2x (30s em RM c/ 1 min trote)", targetPaceKm: paces.marathonPace };
            }
        } else if (currentWeek === 48) { // Semana da Prova
            if (dayName === "SAT") {
                workout = { type: "Descanso", description: "Descanso total no dia anterior à prova." };
            } else if (dayName === "TUE" || dayName === "THU") {
                workout = { type: "Trote Pré-Prova", durationMinutes: 20, description: "20 min de trote muito leve com 2x (30s em RM)", targetPaceKm: paces.marathonPace };
            }
        }
    }

    // Se por algum motivo não for gerado um treino específico, um padrão
    if (!workout.type) {
        workout = {
            type: "Corrida Leve Padrão",
            durationMinutes: 40,
            description: "40 min de corrida leve. Ajuste o plano no seu perfil."
        };
    }

    return workout;
};