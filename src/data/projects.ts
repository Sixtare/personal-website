export interface ProjectFeature {
  title: string;
  description: string;
  icon: string; // Material Symbol name
}

export interface ProjectData {
  slug: string;
  title: string;
  subtitle: string;
  tagline: string;
  longDescription: string;
  role: string;
  stack: string[];
  githubUrl: string;
  demoUrl?: string;
  features: ProjectFeature[];
  heroType: "steam-stats" | "steam-family-bot" | "smw-assembly-hacks" | "chibi-chops" | "multiwave-tui";
  label: string; // short description shown on cards and above the title
  accent: string; // project color, used as light on cards and the project page
  imageUrl?: string;
}

export const projects: Record<string, ProjectData> = {
  "steam-stats": {
    slug: "steam-stats",
    title: "Steam Stats",
    subtitle: "Análise de Perfis da Steam",
    tagline: "Uma plataforma de análise e comparação de perfis da Steam, gerando relatórios de valor e afinidade de jogos.",
    longDescription: "Steam Stats é uma aplicação full-stack que transforma dados do seu perfil da Steam em visualizações interativas e análises detalhadas. Descubra estatísticas sobre sua biblioteca de jogos, horas jogadas, valor estimado da conta, distribuição de gêneros e muito mais. Conta com um avançado comparador que confronta dois perfis de jogadores, calculando similaridade de cosseno com base nos gostos e horas jogadas.",
    role: "Desenvolvedor Full Stack",
    stack: ["Java 25", "Spring Boot", "PostgreSQL", "Next.js", "TypeScript", "Tailwind", "Docker"],
    githubUrl: "https://github.com/Sixtare/steam-stats",
    demoUrl: "https://steamstats.sestare.dev/",
    heroType: "steam-stats",
    label: "Steam Profile Analytics",
    accent: "#60a5fa",
    imageUrl: "/steamstats.png",
    features: [
      {
        title: "Dashboard de Perfil",
        description: "Exibe avatar, nível Steam, idade da conta, total de horas jogadas e valor estimado da biblioteca de jogos com base na Steam Store.",
        icon: "dashboard"
      },
      {
        title: "Comparação Avançada",
        description: "Compare dois perfis lado a lado para encontrar jogos em comum, horas jogadas equivalentes e a porcentagem de similaridade de cosseno.",
        icon: "compare_arrows"
      },
      {
        title: "Filtros e Scroll Infinito",
        description: "Navegação fluida na biblioteca com scroll infinito sob demanda, imagens reais dos títulos e busca dinâmica instantânea.",
        icon: "filter_list"
      }
    ]
  },
  "multiwave-tui": {
    slug: "multiwave-tui",
    title: "Multiwave TUI",
    subtitle: "Visualizador de Áudio no Terminal",
    tagline: "Visualizador de áudio para o terminal que captura o som do sistema ou de um único aplicativo e desenha o espectro em tempo real.",
    longDescription: "Multiwave TUI é um visualizador de áudio escrito em Rust que roda direto no terminal. Ele captura tudo o que o sistema está tocando, via PulseAudio/PipeWire no Linux e WASAPI loopback no Windows, ou apenas o aplicativo que você escolher, e transforma o sinal em um espectro de até 512 barras. São duas FFTs com janela de Hann, uma longa para os graves e outra curta para os agudos, com escala em dB e sensibilidade automática. Tudo se ajusta pelo teclado, e as preferências ficam salvas entre as execuções.",
    role: "Criador e Desenvolvedor",
    stack: ["Rust", "ratatui", "crossterm", "cpal", "realfft", "WASAPI"],
    githubUrl: "https://github.com/Sixtare/multiwave-tui",
    heroType: "multiwave-tui",
    label: "Terminal Audio Visualizer",
    accent: "#c084fc",
    imageUrl: "/multiwave.png",
    features: [
      {
        title: "Captura do Sistema ou por App",
        description: "Grava a saída de áudio do sistema ou isola um único aplicativo que esteja tocando, tanto no Linux quanto no Windows.",
        icon: "graphic_eq"
      },
      {
        title: "Espectro em Tempo Real",
        description: "Duas FFTs com janela de Hann geram de 32 a 512 barras em escala logarítmica, de 40 Hz a 16 kHz, a até 120 FPS.",
        icon: "equalizer"
      },
      {
        title: "Visual Personalizável",
        description: "Blocos ou braille, cor única, gradientes ou arco-íris, reflexo espelhado e suavização, tudo ajustado pelo teclado e salvo para a próxima vez.",
        icon: "palette"
      }
    ]
  },
  "steam-family-bot": {
    slug: "steam-family-bot",
    title: "Steam Family Bot",
    subtitle: "Bot de Ajuda para Discord",
    tagline: "Bot para o Discord que monitora o catálogo compartilhado e as aquisições de jogos da sua família na Steam.",
    longDescription: "Steam Family Bot é um bot de Discord que gerencia grupos de compartilhamento de jogos da Steam. Ele permite criar uma família virtual com até 6 membros, adicionar os respectivos perfis Steam (por URL completa ou vanity URL) e receber notificações automáticas em tempo real no canal do servidor sempre que alguém comprar um jogo novo.",
    role: "Desenvolvedor Full Stack",
    stack: ["Java 21", "JDA 6.4.1", "SQLite", "HikariCP", "JDBI"],
    githubUrl: "https://github.com/Sixtare/steam-family-bot",
    heroType: "steam-family-bot",
    label: "Steam Helper Discord Bot",
    accent: "#f472b6",
    imageUrl: "/familybot.png",
    features: [
      {
        title: "Notificações em Tempo Real",
        description: "O bot realiza varreduras automáticas periódicas e envia alertas imediatos sempre que novos jogos forem detectados nas contas.",
        icon: "notifications_active"
      },
      {
        title: "Painel de Comandos Interativos",
        description: "Controle as configurações do bot no servidor e adicione perfis de maneira ágil usando o comando slash interativo /family.",
        icon: "terminal"
      },
      {
        title: "Destino Personalizável",
        description: "Use o comando /setupchannel para definir de forma flexível se as notificações devem ser postadas no canal ou enviadas por DM.",
        icon: "settings"
      }
    ]
  },
  "smw-assembly-hacks": {
    slug: "smw-assembly-hacks",
    title: "Smw Assembly Hacks",
    subtitle: "Hacks em Assembly 65c816 para SMW",
    tagline: "Modificações de baixo nível em assembly 65c816 para SNES, rotinas de gameplay e patches para Super Mario World.",
    longDescription: "Este repositório serve como uma biblioteca organizada de modificações e patches de baixo nível para a ROM americana de Super Mario World (SNES). Escrito em assembly 65c816 nativo, o código permite alterar dinamicamente mecânicas de física do Mario, comportamento de inimigos (sprites), blocos customizados e otimizações de performance.",
    role: "ROM Hacker e Desenvolvedor Retro",
    stack: ["65c816 Assembly", "Asar Assembler", "SNES Architecture", "UberASM", "Lunar Magic"],
    githubUrl: "https://github.com/Sixtare/smw-65c816-asm",
    heroType: "smw-assembly-hacks",
    label: "65c816 Assembly Hacks for SMW",
    accent: "#2dd4bf",
    imageUrl: "/smwhacks.png",
    features: [
      {
        title: "Mecânicas Inéditas",
        description: "Adicione mecânicas e lógicas customizadas ao motor original de Super Mario World que seriam impossíveis em editores convencionais.",
        icon: "extension"
      },
      {
        title: "Compilação Prática",
        description: "Patches organizados de forma limpa e modular para aplicação direta na ROM utilizando o assembler Asar ou UberASM.",
        icon: "build"
      },
      {
        title: "Depuração de Sistema",
        description: "Roteiros depurados e validados instrução por instrução para garantir compatibilidade real com o console SNES original.",
        icon: "bug_report"
      }
    ]
  },
  "chibi-chops": {
    slug: "chibi-chops",
    title: "Chibi Chops",
    subtitle: "Cortes e Conversão de Vídeo",
    tagline: "Utilitário desktop leve para corte e conversão de vídeo alimentado por FFmpeg e VLC.",
    longDescription: "ChibiChops é um utilitário desktop projetado para simplificar e acelerar tarefas do dia a dia, como cortar trechos de vídeos ou converter arquivos de formato. Ele atua como um wrapper leve e veloz para os executáveis do FFmpeg/FFprobe, eliminando a lentidão e complexidade de editores de vídeo tradicionais.",
    role: "Criador e Desenvolvedor",
    stack: ["Java 17", "FFmpeg", "FFprobe", "vlcj (VLC 3.x)", "JavaFX"],
    githubUrl: "https://github.com/Sixtare/ChibiChops",
    heroType: "chibi-chops",
    label: "Video Splicing and Converter",
    accent: "#818cf8",
    imageUrl: "/chibichops.png",
    features: [
      {
        title: "Cortes sem Perda (Trim)",
        description: "Extraia cenas e segmentos específicos de vídeos de alta definição instantaneamente sem re-renderização, preservando a qualidade.",
        icon: "content_cut"
      },
      {
        title: "Conversão de Formatos",
        description: "Mecanismo flexível para alternar entre formatos comuns de vídeo e áudio utilizando predefinições otimizadas do FFmpeg.",
        icon: "transform"
      },
      {
        title: "Visualização Integrada",
        description: "Interface intuitiva com player integrado rodando em VLC (vlcj) para marcar com precisão cirúrgica os pontos de corte.",
        icon: "movie"
      }
    ]
  },
};
