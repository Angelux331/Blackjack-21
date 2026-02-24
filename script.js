const apiBase = "https://deckofcardsapi.com/api/deck";

let deckId;
let playerCards = [];
let dealerCards = [];
let hideDealerCard = true;

const btnStart = document.getElementById("btn-start");
const btnHit = document.getElementById("btn-hit");
const btnStand = document.getElementById("btn-stand");

const playerArea = document.getElementById("player-cards");
const dealerArea = document.getElementById("dealer-cards");
const playerScoreText = document.getElementById("player-score");
const dealerScoreText = document.getElementById("dealer-score");
const messageText = document.getElementById("message");

btnStart.addEventListener("click", startGame);
btnHit.addEventListener("click", playerHit);
btnStand.addEventListener("click", dealerTurn);

async function startGame() {
  resetGame();

  hideDealerCard = true;

  // Obtener nuevo deck
  const res = await fetch(`${apiBase}/new/shuffle/?deck_count=1`);
  const data = await res.json();
  deckId = data.deck_id;

  // Repartir 2 cartas al jugador y 2 a la casa
  await drawCard(playerCards, 2);
  await drawCard(dealerCards, 2);

  updateDisplay();

  btnHit.disabled = false;
  btnStand.disabled = false;
  btnStart.disabled = true;
}

function resetGame() {
  playerCards = [];
  dealerCards = [];
  playerArea.innerHTML = "";
  dealerArea.innerHTML = "";
  playerScoreText.textContent = "Score: 0";
  dealerScoreText.textContent = "Score: 0";
  messageText.textContent = "";
  btnHit.disabled = true;
  btnStand.disabled = true;
  btnStart.disabled = false;
}

async function drawCard(hand, count = 1) {
  const res = await fetch(`${apiBase}/${deckId}/draw/?count=${count}`);
  const data = await res.json();
  data.cards.forEach((card) => hand.push(card));
}

function updateDisplay() {
  showCards(playerArea, playerCards);
  showCards(dealerArea, dealerCards, hideDealerCard);

  const playerScore = calculateScore(playerCards);
  const dealerScore = calculateScore(dealerCards);

  playerScoreText.textContent = `Score: ${playerScore}`;
  dealerScoreText.textContent = `Score: ${dealerScore}`;

  if (playerScore > 21)
    endGame(
      "Perdiste JHASJKDHGFJASDGFHJASGDFHJASGDFASHJKDFGJHKSADFASJKGHDFJKASGDFJKHGSADJKFHGASHJKDFGASHJKDFG",
    );
  if (dealerScore === 21) endGame("La casa tiene 21");
}

function showCards(area, cards, hideSecond = false) {
  area.innerHTML = "";

  cards.forEach((c, index) => {
    const img = document.createElement("img");

    // Si es el dealer, segunda carta y debe ocultarse
    if (hideSecond && area === dealerArea && index === 1) {
      img.src = "https://deckofcardsapi.com/static/img/back.png";
    } else {
      img.src = c.image;
    }

    area.appendChild(img);
  });
}

function calculateScore(hand) {
  let total = 0,
    aces = 0;

  hand.forEach((card) => {
    let value = card.value;
    if (value === "ACE") {
      aces++;
      total += 11;
    } else if (["KING", "QUEEN", "JACK"].includes(value)) {
      total += 10;
    } else {
      total += parseInt(value);
    }

  });

  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return total;
}

async function playerHit() {
  await drawCard(playerCards, 1);
  updateDisplay();
}

async function dealerTurn() {
  btnHit.disabled = true;
  btnStand.disabled = true;

  hideDealerCard = false;
  updateDisplay();

  let dealerScore = calculateScore(dealerCards);

  while (dealerScore < 17) {
    await drawCard(dealerCards, 1);
    dealerScore = calculateScore(dealerCards);
    updateDisplay();
  }

  decideWinner();
}

function decideWinner() {
  const playerScore = calculateScore(playerCards);
  const dealerScore = calculateScore(dealerCards);

  if (dealerScore > 21) endGame("La casa excede 21 - Ganaste!");
  else if (dealerScore === playerScore) endGame("Empate");
  else if (playerScore > dealerScore) endGame("Ganaste!");
  else
    endGame(
      "Perdiste JHASJKDHGFJASDGFHJASGDFHJASGDFASHJKDFGJHKSADFASJKGHDFJKASGDFJKHGSADJKFHGASHJKDFGASHJKDFG",
    );
}
 
function endGame(msg) {
  messageText.textContent = msg;
  btnHit.disabled = true;
  btnStand.disabled = true;
  btnStart.disabled = false;
}
