# 🎵 Studio Musical Interativo

Uma aplicação web completa de síntese de áudio que implementa um piano virtual, drum pads, sequenciador de batidas e visualizador de áudio em tempo real usando a Web Audio API.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

## 📋 Índice

- [Características](#-características)
- [Demonstração](#-demonstração)
- [Tecnologias](#-tecnologias)
- [Instalação](#-instalação)
- [Uso](#-uso)
- [Arquitetura](#-arquitetura)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Documentação do Código](#-documentação-do-código)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

## ✨ Características

### 🎹 Piano Virtual
- **2 oitavas completas** (24 teclas) com suporte a mouse, touch e teclado
- **5 instrumentos diferentes** com síntese realista:
  - 🎹 Piano - Som suave com harmônicos ricos
  - 🎸 Guitarra - Som brilhante com ataque rápido
  - 🎸 Violão (Bass) - Som mais quente e sustentado
  - 🎺 Flauta - Som aéreo e delicado
  - 🥁 Bateria - Sons percussivos
- **Controles avançados**:
  - Volume (0-100%)
  - Seleção de oitava (2-6)
  - Reverb (0-100%)
  - Sustain (0-100%)

### 🥁 Drum Pads
- 8 pads de bateria com sons sintetizados:
  - Kick, Snare, Hi-Hat, Clap
  - Tom 1, Tom 2, Cymbal, Cowbell
- Feedback visual ao tocar
- Sons criados com síntese de áudio (sem samples)

### 🎼 Sequenciador de Batidas
- Grade de 16 passos para 4 instrumentos
- Controle de BPM (60-180)
- Botões Play, Stop e Clear
- Indicador visual do passo atual
- Sincronização precisa com Web Audio API

### 📊 Visualizador de Áudio
- 3 modos de visualização:
  - **Barras** - Espectro de frequência em barras verticais
  - **Onda** - Forma de onda em tempo real
  - **Circular** - Visualização radial de frequências
- Gradientes coloridos dinâmicos
- Animação suave a 60 FPS

### 🎨 Interface Moderna
- Design premium com glassmorphism
- Tema claro/escuro com persistência
- Animações suaves e micro-interações
- Totalmente responsivo para mobile e desktop
- Gradientes vibrantes e efeitos de glow

## 🎮 Demonstração

### Controles do Teclado

**Primeira Oitava:**
```
A W S E D F T G Y H U J
C C# D D# E F F# G G# A A# B
```

**Segunda Oitava:**
```
Z X C V B N M
C D E F G A B
```

## 🛠 Tecnologias

- **HTML5** - Estrutura semântica
- **CSS3** - Design moderno com variáveis CSS e animações
- **JavaScript (ES6+)** - Lógica da aplicação
- **Web Audio API** - Síntese e processamento de áudio
- **Canvas API** - Visualização de áudio
- **Google Fonts** - Tipografia (Inter)

## 📦 Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/studio-musical.git
```

2. Navegue até o diretório:
```bash
cd studio-musical
```

3. Abra o arquivo `index.html` em um navegador moderno:
```bash
# No Windows
start index.html

# No macOS
open index.html

# No Linux
xdg-open index.html
```

**Nota:** Não é necessário servidor web. A aplicação roda completamente no cliente.

## 🎯 Uso

### Tocando Piano

1. **Com o Mouse/Touch:**
   - Clique ou toque nas teclas do piano
   - Mantenha pressionado para sustain

2. **Com o Teclado:**
   - Use as teclas mapeadas (A-J para primeira oitava, Z-M para segunda)
   - Pressione e segure para notas sustentadas

3. **Selecionando Instrumentos:**
   - Use o dropdown "Instrumento" no topo do piano
   - Escolha entre Piano, Guitarra, Violão, Flauta ou Bateria

4. **Ajustando Parâmetros:**
   - **Volume:** Controla a intensidade do som
   - **Oitava:** Muda a altura das notas (2-6)
   - **Reverb:** Adiciona profundidade espacial
   - **Sustain:** Controla duração das notas

### Usando Drum Pads

1. Clique nos pads para tocar sons de bateria
2. Cada pad tem um som único sintetizado
3. Use em conjunto com o sequenciador para criar ritmos

### Criando Batidas no Sequenciador

1. Clique nos quadrados para ativar/desativar passos
2. Cada linha representa um instrumento diferente
3. Ajuste o BPM com o slider
4. Clique em **Play** para iniciar
5. Use **Clear** para limpar todos os passos

### Visualizando Áudio

1. Clique em **Iniciar Áudio** para ativar o visualizador
2. Selecione o tipo de visualização no dropdown
3. Toque qualquer som para ver a visualização

## 🏗 Arquitetura

### Síntese de Áudio

A aplicação usa síntese aditiva com múltiplos osciladores para criar sons ricos:

```javascript
// Exemplo de configuração de instrumento
piano: {
    waveform: 'sine',      // Forma de onda base
    attack: 0.01,          // Tempo de ataque (segundos)
    decay: 0.3,            // Tempo de decay
    sustain: 0.7,          // Nível de sustain (0-1)
    release: 0.5,          // Tempo de release
    harmonics: [1, 0.5, 0.25, 0.125]  // Amplitudes dos harmônicos
}
```

### Envelope ADSR

Cada nota segue um envelope ADSR (Attack, Decay, Sustain, Release):

1. **Attack:** Tempo para atingir volume máximo
2. **Decay:** Tempo para decair ao nível de sustain
3. **Sustain:** Nível mantido enquanto a tecla está pressionada
4. **Release:** Tempo para silenciar após soltar a tecla

### Processamento de Áudio

```
Oscilador → Ganho → Filtro → Reverb → Analisador → Saída
```

## 📁 Estrutura do Projeto

```
studio-musical/
│
├── index.html          # Estrutura HTML principal
├── style.css           # Estilos e design
├── script.js           # Lógica da aplicação
└── README.md          # Documentação
```

### index.html
- Estrutura semântica com seções para cada componente
- Meta tags para SEO e responsividade
- Links para Google Fonts

### style.css
- Variáveis CSS para temas
- Design system com tokens de cor, espaçamento e sombras
- Animações e transições suaves
- Media queries para responsividade

### script.js
- Configurações de instrumentos e sons
- Funções de síntese de áudio
- Gerenciamento de eventos
- Visualização de áudio

## 📚 Documentação do Código

### Principais Funções

#### `initAudioContext()`
Inicializa o contexto de áudio e o analisador para visualização.

#### `createPiano()`
Gera o teclado do piano com 2 oitavas (24 teclas) e adiciona event listeners.

#### `playNote(note, octaveOffset)`
Toca uma nota musical com o instrumento atual usando síntese aditiva e envelope ADSR.

**Parâmetros:**
- `note` (string): Nome da nota (ex: "C", "C#", "D")
- `octaveOffset` (number): Offset de oitava (0 ou 1)

#### `stopNote(noteWithOctave)`
Para de tocar uma nota aplicando o envelope de release.

**Parâmetros:**
- `noteWithOctave` (string): Nota com oitava (ex: "C_0")

#### `playDrum(drumName, element)`
Toca um som de bateria sintetizado usando osciladores e filtros.

**Parâmetros:**
- `drumName` (string): Nome do som de bateria
- `element` (HTMLElement): Elemento do pad para feedback visual

#### `playSequence()`
Inicia a reprodução do sequenciador tocando sons nos passos ativos.

#### `drawBars(ctx, canvas)`, `drawWave(ctx, canvas)`, `drawCircle(ctx, canvas)`
Funções de visualização de áudio em diferentes estilos.

### Estruturas de Dados

#### `noteFrequencies`
Objeto mapeando notas musicais para suas frequências em Hz (4ª oitava).

#### `instrumentConfigs`
Objeto contendo configurações ADSR e harmônicos para cada instrumento.

#### `drumSounds`
Objeto com configurações de frequência e decay para sons de bateria.

#### `sequencerData`
Objeto com arrays de 16 booleanos para cada instrumento do sequenciador.

## 🎨 Customização

### Adicionando Novos Instrumentos

1. Adicione uma nova configuração em `instrumentConfigs`:

```javascript
violino: {
    waveform: 'sawtooth',
    attack: 0.1,
    decay: 0.2,
    sustain: 0.9,
    release: 0.4,
    harmonics: [1, 0.8, 0.6, 0.4, 0.2]
}
```

2. Adicione a opção no HTML:

```html
<option value="violino">🎻 Violino</option>
```

### Modificando Cores

Edite as variáveis CSS em `style.css`:

```css
:root {
    --accent-primary: #6366f1;  /* Cor primária */
    --accent-secondary: #8b5cf6; /* Cor secundária */
}
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/NovaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/NovaFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🙏 Agradecimentos

- Web Audio API pela poderosa API de síntese de áudio
- Google Fonts pela tipografia Inter
- Comunidade de desenvolvedores web por inspiração e recursos

## 📞 Contato

- **Autor:** Seu Nome
- **Email:** seu.email@exemplo.com
- **GitHub:** [@seu-usuario](https://github.com/seu-usuario)

---

Feito com ❤️ usando Web Audio API
