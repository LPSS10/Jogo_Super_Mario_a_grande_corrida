# Jogo do Super Mario — A Grande Corrida

[![Jogar Agora (GitHub Pages)](https://img.shields.io/badge/Demo-GitHub%20Pages-1e5eff?style=for-the-badge&logo=githubpages&logoColor=white)](https://lpss10.github.io/Jogo_Super_Mario_a_grande_corrida/)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](#)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](#)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](#)

Jogo de corrida infinita (*endless runner*) inspirado no Super Mario no navegador, desenvolvido com **HTML5, CSS3 e JavaScript puro**. Conta com tela inicial, níveis de dificuldade, áudio via Web Audio API, recorde local e dinâmica de clima a partir de 600 pontos.

> **Demonstração online:** [Jogar no GitHub Pages](https://lpss10.github.io/Jogo_Super_Mario_a_grande_corrida/)

## Demonstração

| Cenário / Tela 1 | Cenário / Tela 2 |
| :---: | :---: |
| ![Demonstração 1 do jogo](assets/demo1.png) | ![Demonstração 2 do jogo](assets/demo2.png) |

| Cenário / Tela 3 | Cenário / Tela 4 |
| :---: | :---: |
| ![Demonstração 3 do jogo](assets/demo3.png) | ![Demonstração 4 do jogo](assets/demo4.png) |

| Cenário / Tela 5 | Cenário / Tela 6 |
| :---: | :---: |
| ![Demonstração 5 do jogo](assets/demo5.png) | ![Demonstração 6 do jogo](assets/demo6.png) |

## Funcionalidades

- **Tela inicial com níveis de dificuldade:** escolha entre **Fácil**, **Médio** e **Difícil** (ajusta a velocidade dos canos e o multiplicador de pontuação)
- **Tela de Game Over:** exibe dificuldade, pontuação final, recorde salvo no `localStorage` e atalho para voltar ao menu
- **Reinício rápido:** no Game Over, reinicie clicando em **Reiniciar**, tocando na tela ou apertando qualquer tecla (após um curto intervalo de segurança)
- **Cenário em tela cheia:** layout responsivo sem faixa preta inferior
- **Clima dinâmico (a partir de 600 pontos):** começa de **Dia** e, a cada 600 pontos, sorteia entre **Final de tarde**, **Noite** e **Chuva** sem repetir o clima atual
- **Áudio sem arquivos externos:** efeitos sonoros, música de fundo simples e botão **Som: ON/OFF** no HUD via **Web Audio API**

## Controles

| Ação | Teclado | Mobile / Mouse |
| :--- | :--- | :--- |
| Pular | `Espaço` ou `Seta para cima` | Toque na tela |
| Reiniciar (Game Over) | Qualquer tecla | Toque na tela ou botão **Reiniciar** |

## Estrutura do projeto

```text
Jogo_Super_Mario_a_grande_corrida/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── demo1.png
    ├── demo2.png
    ├── demo3.png
    ├── demo4.png
    ├── demo5.png
    ├── demo6.png
    └── imgs/
        ├── Mario-ico.ico
        ├── clouds.png
        ├── mario.gif
        ├── pipe.png
        ├── game-over.png
        ├── Chuva.png
        ├── Finaldetarde.png
        └── Noite.png