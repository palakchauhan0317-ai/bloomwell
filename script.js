"use strict";

const FOOD_DB = [
  { name: "Avocado toast", emoji: "🥑", category: "Breakfast", calories: 285, protein: 8, carbs: 31, fats: 15 },
  { name: "Greek yogurt", emoji: "🥣", category: "Breakfast", calories: 130, protein: 17, carbs: 9, fats: 3 },
  { name: "Oatmeal with berries", emoji: "🫐", category: "Breakfast", calories: 245, protein: 8, carbs: 42, fats: 5 },
  { name: "Banana", emoji: "🍌", category: "Snack", calories: 105, protein: 1, carbs: 27, fats: 0 },
  { name: "Almonds (1 handful)", emoji: "🥜", category: "Snack", calories: 164, protein: 6, carbs: 6, fats: 14 },
  { name: "Apple", emoji: "🍎", category: "Snack", calories: 95, protein: 0, carbs: 25, fats: 0 },
  { name: "Quinoa veggie bowl", emoji: "🥗", category: "Lunch", calories: 420, protein: 16, carbs: 58, fats: 14 },
  { name: "Grilled salmon", emoji: "🐟", category: "Dinner", calories: 367, protein: 39, carbs: 0, fats: 22 },
  { name: "Lentil soup", emoji: "🍲", category: "Lunch", calories: 230, protein: 18, carbs: 36, fats: 3 },
  { name: "Hummus & carrots", emoji: "🥕", category: "Snack", calories: 150, protein: 5, carbs: 17, fats: 8 },
  { name: "Chicken salad", emoji: "🥬", category: "Lunch", calories: 350, protein: 32, carbs: 18, fats: 17 },
  { name: "Brown rice (1 cup)", emoji: "🍚", category: "Dinner", calories: 216, protein: 5, carbs: 45, fats: 2 }
];

const RECOMMENDATIONS = [
  { name: "Rainbow grain bowl", description: "Crunchy greens, grains & tahini", tag: "BALANCED BOWL", kcal: 420, emoji: "🥗", image: "photo-1512621776951-a57141f2eefd" , food: "Quinoa veggie bowl"},
  { name: "Berry breakfast oats", description: "A cozy start with a bright twist", tag: "MORNING FAVORITE", kcal: 245, emoji: "🫐", image: "photo-1517673132405-a56a62b18caf", food: "Oatmeal with berries"},
  { name: "Garden hummus plate", description: "A little crunch for your afternoon", tag: "EASY SNACK", kcal: 150, emoji: "🥕", image: "photo-1547592180-85f173990554", food: "Hummus & carrots"},
  { name: "Salmon & greens", description: "A satisfying, simple supper", tag: "DINNER IDEA", kcal: 367, emoji: "🐟", image: "photo-1467003909585-2f8a72700288", food: "Grilled salmon"},
  { name: "Creamy yogurt bowl", description: "Cool, creamy and protein-rich", tag: "QUICK BREAKFAST", kcal: 130, emoji: "🥣", image: "photo-1488477181946-6428a0291777", food: "Greek yogurt"},
  { name: "Lentil comfort soup", description: "A warm bowl with plant protein", tag: "FEEL-GOOD LUNCH", kcal: 230, emoji: "🍲", image: "photo-1547592180-85f173990554", food: "Lentil soup"}
];
const QUIZ = [
  { q: "Which of these is a good source of fiber?", choices: ["Lentils", "Butter", "Chicken breast", "Cheddar"], answer: 0, fact: "Lentils are rich in fiber and plant-based protein." },
  { q: "Which nutrient helps your body build and repair muscles?", choices: ["Protein", "Fiber", "Water", "Vitamin C"], answer: 0, fact: "Protein provides building blocks your body uses to maintain and repair muscle." },
  { q: "Which is a gentle way to stay hydrated?", choices: ["Sip water through the day", "Wait until bedtime", "Skip drinks with meals", "Only drink when exercising"], answer: 0, fact: "Regular sips throughout the day can make hydration an easy habit." }
];

const $ = (selector) => document.querySelector(selector);
const localDateKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
let state;
try {
  const saved = JSON.parse(localStorage.getItem("bloomwell-state") || "null");
  state = saved?.date === localDateKey() ? saved : { date: localDateKey(), meals: [], water: 0 };
} catch { state = { date: localDateKey(), meals: [], water: 0 }; }
let quizIndex = 0;
let quizScore = 0;
let answered = false;

function save() { localStorage.setItem("bloomwell-state", JSON.stringify(state)); }
function renderNutrition() {
  const totals = state.meals.reduce((t, f) => ({ calories:t.calories+f.calories, protein:t.protein+f.protein, carbs:t.carbs+f.carbs, fats:t.fats+f.fats }), {calories:0,protein:0,carbs:0,fats:0});
  $("#calories-eaten").textContent = totals.calories.toLocaleString();
  $("#calories-left").textContent = Math.max(0, 2000-totals.calories).toLocaleString();
  $("#calorie-percent").textContent = `${Math.min(100,Math.round(totals.calories/2000*100))}%`;
  $("#calorie-progress").style.width = `${Math.min(100,totals.calories/2000*100)}%`;
  for (const [key,target] of [["protein",100],["carbs",250],["fats",70]]) {
    $(`#${key}-eaten`).textContent = totals[key];
    $(`#${key}-progress`).style.width = `${Math.min(100,totals[key]/target*100)}%`;
  }
  $("#meal-count").textContent = `${state.meals.length} ${state.meals.length===1?"item":"items"}`;
  $("#empty-state").hidden = state.meals.length > 0;
  $("#meal-list").innerHTML = state.meals.map((meal,i) => `<li><span class="meal-info"><span class="meal-emoji">${meal.emoji}</span><span>${escapeHtml(meal.name)}<small>${meal.category} · P ${meal.protein}g · C ${meal.carbs}g · F ${meal.fats}g</small></span></span><span><span class="meal-calories">${meal.calories} kcal</span><button class="remove-meal" data-remove="${i}" aria-label="Remove ${escapeHtml(meal.name)}">×</button></span></li>`).join("");
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function renderWater() {
  $("#water-count").textContent = state.water;
  $("#water-glasses").innerHTML = Array.from({length:8},(_,i)=>`<span class="glass ${i<state.water?"filled":""}" aria-hidden="true"></span>`).join("");
  $("#add-water").textContent = state.water >= 8 ? "✓ Daily goal reached" : "＋ Add a glass";
  $("#add-water").disabled = state.water >= 8;
}
function showSearchResults(query) {
  const results = query.trim() ? FOOD_DB.filter(f=>f.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0,5) : [];
  $("#search-results").innerHTML = results.map((f,i)=>`<div class="food-result"><strong>${f.emoji} ${escapeHtml(f.name)}</strong><span>${f.calories} kcal · ${f.protein}g protein</span><button data-add-food="${FOOD_DB.indexOf(f)}">Add</button></div>`).join("");
  if (query.trim() && !results.length) $("#search-results").innerHTML = `<p class="muted">No match yet. Try “apple”, “oats” or “salmon”.</p>`;
}
function addFood(food) {
  state.meals.push({...food}); save(); renderNutrition();
  $("#search-results").innerHTML = `<p class="muted">${food.emoji} ${escapeHtml(food.name)} added to your diary.</p>`;
  $("#food-search").value = "";
}
function renderRecommendations() {
  const chosen = [...RECOMMENDATIONS].sort(()=>Math.random()-.5).slice(0,3);
  $("#recommendations").innerHTML = chosen.map(item=>`<article class="meal-card"><div class="meal-image"><img loading="lazy" src="https://images.unsplash.com/${item.image}?q=80&w=700&auto=format&fit=crop" alt="${escapeHtml(item.name)}"><span class="meal-tag">${item.tag}</span></div><div class="meal-card-content"><h3>${item.emoji} ${item.name}</h3><p>${item.description}</p><div class="meal-card-bottom"><strong>${item.kcal} kcal</strong><button data-recommend-food="${escapeHtml(item.food)}">＋ Add to diary</button></div></div></article>`).join("");
}
function renderQuiz() {
  if (quizIndex >= QUIZ.length) {
    $("#quiz-step").textContent = "QUIZ COMPLETE"; $("#quiz-meter").style.width = "100%";
    $("#quiz-question").textContent = `Lovely work — ${quizScore} out of ${QUIZ.length} correct!`;
    $("#quiz-choices").innerHTML = ""; $("#quiz-feedback").textContent = "A little curiosity goes a long way. Take another round whenever you like.";
    $("#next-question").hidden = false; $("#next-question").innerHTML = "Play again <span>↻</span>"; return;
  }
  const item=QUIZ[quizIndex]; answered=false;
  $("#quiz-step").textContent=`QUESTION ${quizIndex+1} OF ${QUIZ.length}`;
  $("#quiz-score").textContent=quizScore?`${quizScore} correct so far`:"";
  $("#quiz-meter").style.width=`${quizIndex/QUIZ.length*100}%`;
  $("#quiz-question").textContent=item.q; $("#quiz-feedback").textContent=""; $("#next-question").hidden=true; $("#next-question").innerHTML="Next question <span>→</span>";
  $("#quiz-choices").innerHTML=item.choices.map((c,i)=>`<button data-answer="${i}">${c}</button>`).join("");
}
$("#today-date").textContent=new Intl.DateTimeFormat(undefined,{weekday:"short",month:"short",day:"numeric"}).format(new Date());
$("#food-search").addEventListener("input",e=>showSearchResults(e.target.value));
$("#search-button").addEventListener("click",()=>showSearchResults($("#food-search").value));
$("#food-search").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();showSearchResults(e.target.value);}});
$("#search-results").addEventListener("click",e=>{const button=e.target.closest("[data-add-food]");if(button)addFood(FOOD_DB[Number(button.dataset.addFood)]);});
$("#meal-list").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){state.meals.splice(Number(b.dataset.remove),1);save();renderNutrition();}});
$("#add-water").addEventListener("click",()=>{state.water=Math.min(8,state.water+1);save();renderWater();});
$("#recommendations").addEventListener("click",e=>{const b=e.target.closest("[data-recommend-food]");if(b){const food=FOOD_DB.find(f=>f.name===b.dataset.recommendFood);if(food)addFood(food);document.querySelector("#tracker").scrollIntoView({behavior:"smooth"});}});
$("#refresh-recommendations").addEventListener("click",renderRecommendations);
$("#quiz-choices").addEventListener("click",e=>{const b=e.target.closest("[data-answer]");if(!b||answered)return;answered=true;const answer=Number(b.dataset.answer),item=QUIZ[quizIndex];$("#quiz-choices").querySelectorAll("button").forEach((button,i)=>{button.disabled=true;if(i===item.answer)button.classList.add("correct");else if(i===answer)button.classList.add("incorrect");});if(answer===item.answer)quizScore++;$("#quiz-score").textContent=`${quizScore} correct`;$("#quiz-feedback").textContent=`${answer===item.answer?"That’s right!":"Good try!"} ${item.fact}`;$("#next-question").hidden=false;});
$("#next-question").addEventListener("click",()=>{if(quizIndex>=QUIZ.length){quizIndex=0;quizScore=0;}else quizIndex++;renderQuiz();});
renderNutrition();renderWater();renderRecommendations();renderQuiz();
