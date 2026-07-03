var globalRecipes = [];
var activeViewMode = "grid"; 
var selectedArea = ""; 

var mealCategoriesSection = document.getElementById("meal-categories-section");
var allRecipesSection = document.getElementById("all-recipes-section");
var recipeDetailModal = document.getElementById("recipe-detail-modal");
var recipesWrapper = document.getElementById("recipes-wrapper");
var recipeCountText = document.querySelector("#all-recipes-section h2 + p");

function loadRecipesFromAPI(searchQuery) {
  var query = searchQuery || "chicken"; 
  recipeCountText.textContent = "Loading recipes from server...";

  var xhr = new XMLHttpRequest();
  xhr.open(
    "GET",
    "https://www.themealdb.com/api/json/v1/1/search.php?s=" + query,
    true,
  );

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
      var data = JSON.parse(xhr.responseText);
      globalRecipes = data.meals || [];
      renderRecipes(globalRecipes); 
    }
  };
  xhr.send();
}

function loadRecipesByAreaFromAPI(areaName) {
  recipeCountText.textContent = "Loading " + areaName + " recipes...";

  var xhr = new XMLHttpRequest();
  xhr.open(
    "GET",
    "https://www.themealdb.com/api/json/v1/1/filter.php?a=" + areaName,
    true,
  );

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
      var data = JSON.parse(xhr.responseText);
      globalRecipes = data.meals || [];
      renderRecipes(globalRecipes);
    }
  };
  xhr.send();
}

function loadRecipesByCategoryFromAPI(categoryName) {
  recipeCountText.textContent = "Loading " + categoryName + " recipes...";

  var xhr = new XMLHttpRequest();
  xhr.open(
    "GET",
    "https://www.themealdb.com/api/json/v1/1/filter.php?c=" + categoryName,
    true,
  );

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
      var data = JSON.parse(xhr.responseText);
      globalRecipes = data.meals || [];
      renderRecipes(globalRecipes);
    }
  };
  xhr.send();
}

function fetchMealDetailsFromAPI(mealId) {
  var xhr = new XMLHttpRequest();
  xhr.open(
    "GET",
    "https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + mealId,
    true,
  );

  xhr.onreadystatechange = function () {
    if (xhr.readyState === 4 && xhr.status === 200) {
      var data = JSON.parse(xhr.responseText);
      var meal = data.meals[0];
      if (meal) {
        showMealModal(meal); 
      }
    }
  };
  xhr.send();
}

function renderRecipes(meals) {
  recipesWrapper.innerHTML = "";

  if (meals.length === 0) {
    recipesWrapper.innerHTML =
      '<p class="col-span-4 text-center text-gray-500 py-8 font-medium">No recipes found on the server.</p>';
    recipeCountText.textContent = "Showing 0 recipes";
    return;
  }

  var limit = Math.min(meals.length, 25);

  if (activeViewMode === "grid") {
    recipesWrapper.className =
      "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5";
  } else {
    recipesWrapper.className = "grid grid-cols-1 w-full";
  }

  for (var i = 0; i < limit; i++) {
    var item = meals[i];
    var cardDiv = document.createElement("div");

    if (activeViewMode === "grid") {
      cardDiv.className =
        "recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";
    } else {
      cardDiv.className =
        "recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-col sm:flex-row gap-6 p-4 mb-4 w-full";
    }

    cardDiv.innerHTML =
      '<div class="relative ' +
      (activeViewMode === "grid"
        ? "h-48 w-full"
        : "h-40 w-48 shrink-0 rounded-xl") +
      ' overflow-hidden">' +
      '<img class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src="' +
      item.strMealThumb +
      '" alt="' +
      item.strMeal +
      '" loading="lazy">' +
      '<div class="absolute bottom-3 left-3 flex gap-2">' +
      '<span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">' +
      '<i class="mr-1 text-emerald-600 fas fa-utensils"></i>' +
      (item.strCategory || "Recipe") +
      "</span>" +
      "</div>" +
      "</div>" +
      '<div class="p-4 flex-1 flex flex-col justify-between">' +
      "<div>" +
      '<h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">' +
      item.strMeal +
      "</h3>" +
      '<p class="text-xs text-gray-600 mb-3 line-clamp-2">Click to load full ingredients, preparation steps, and cooking video details from the server logs.</p>' +
      "</div>" +
      "</div>";

    (function (id) {
      cardDiv.addEventListener("click", function () {
        fetchMealDetailsFromAPI(id);
      });
    })(item.idMeal);

    recipesWrapper.appendChild(cardDiv);
  }

  recipeCountText.textContent = "Showing " + limit + " recipes";
}

function showMealModal(meal) {
  recipeDetailModal.querySelector("h2").textContent = meal.strMeal;
  recipeDetailModal.querySelector("#recipe-detail-left p").textContent =
    meal.strInstructions;

  var imgElement = document.getElementById("detail-image");
  imgElement.src = meal.strMealThumb;
  imgElement.alt = meal.strMeal;

  var ingredientsBox = document.getElementById("ingredients-list");
  ingredientsBox.innerHTML = "";

  for (var i = 1; i <= 20; i++) {
    var ingredientName = meal["strIngredient" + i];
    var ingredientMeasure = meal["strMeasure" + i];

    if (ingredientName && ingredientName.trim() !== "") {
      var itemRow =
        '<div class="flex items-center gap-3">' +
        '<input type="checkbox" class="w-5 h-5 text-emerald-600 rounded">' +
        '<span class="text-gray-700">' +
        (ingredientMeasure ? ingredientMeasure : "") +
        " " +
        ingredientName +
        "</span>" +
        "</div>";
      ingredientsBox.insertAdjacentHTML("beforeend", itemRow);
    }
  }

  window.history.pushState({ page: "meal-detail" }, "", "#meal-detail");

  mealCategoriesSection.style.display = "none";
  allRecipesSection.style.display = "none";
  recipeDetailModal.style.display = "block";

  appendModalBackTrigger();
}

function appendModalBackTrigger() {
  var exitBtn = document.getElementById("modal-exit-trigger");
  if (!exitBtn) {
    var actionContainer = recipeDetailModal.querySelector(".px-8.pb-8 .flex");
    exitBtn = document.createElement("button");
    exitBtn.id = "modal-exit-trigger";
    exitBtn.className =
      "flex-1 py-3.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 transition-all text-center";
    exitBtn.textContent = "← Return to Main Menu";
    actionContainer.appendChild(exitBtn);

    exitBtn.addEventListener("click", function () {
      window.history.pushState({ page: "meals-recipes" }, "", "#meals-recipes");
      recipeDetailModal.style.display = "none";
      mealCategoriesSection.style.display = "block";
      allRecipesSection.style.display = "block";
    });
  }
}

var searchInput = document.querySelector(
  '#search-filters-section input[type="text"]',
);
var debounceTimer;
searchInput.addEventListener("input", function (e) {
  clearTimeout(debounceTimer);
  var query = e.target.value.toLowerCase().trim();

  debounceTimer = setTimeout(function () {
    loadRecipesFromAPI(query);
  }, 400);
});

var areaButtons = document.querySelectorAll(".area-filter-btn");
for (var i = 0; i < areaButtons.length; i++) {
  areaButtons[i].addEventListener("click", function () {
    for (var j = 0; j < areaButtons.length; j++) {
      areaButtons[j].className =
        "area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
    }
    this.className =
      "area-filter-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 hover:text-white transition-all";

    selectedArea = this.getAttribute("data-area");

    if (selectedArea === "") {
      window.history.pushState({ page: "meals-recipes" }, "", "#meals-recipes");
      loadRecipesFromAPI("chicken"); 
    } else {
      window.history.pushState(
        { page: selectedArea.toLowerCase() },
        "",
        "#" + selectedArea.toLowerCase(),
      );
      loadRecipesByAreaFromAPI(selectedArea); 
    }
  });
}

var categoryCards = document.querySelectorAll(".category-card");
for (var i = 0; i < categoryCards.length; i++) {
  categoryCards[i].addEventListener("click", function () {
    var clickedCategory = this.getAttribute("data-category");

    for (var j = 0; j < categoryCards.length; j++) {
      categoryCards[j].classList.remove(
        "border-emerald-500",
        "ring-2",
        "ring-emerald-200",
      );
    }
    this.classList.add("border-emerald-500", "ring-2", "ring-emerald-200");

    loadRecipesByCategoryFromAPI(clickedCategory);
  });
}

var gridViewBtn = document.getElementById("grid-view-btn");
var listViewBtn = document.getElementById("list-view-btn");

gridViewBtn.addEventListener("click", function () {
  activeViewMode = "grid";
  gridViewBtn.className = "px-3 py-1.5 bg-white rounded-md shadow-sm";
  listViewBtn.className = "px-3 py-1.5 text-gray-500";
  renderRecipes(globalRecipes);
});

listViewBtn.addEventListener("click", function () {
  activeViewMode = "list";
  listViewBtn.className = "px-3 py-1.5 bg-white rounded-md shadow-sm";
  gridViewBtn.className = "px-3 py-1.5 text-gray-500";
  renderRecipes(globalRecipes);
});

var sidebar = document.getElementById("sidebar");
var overlay = document.getElementById("sidebar-overlay");
var headerMenuBtn = document.getElementById("header-menu-btn");
var sidebarCloseBtn = document.getElementById("sidebar-close-btn");

if (headerMenuBtn) {
  headerMenuBtn.addEventListener("click", function () {
    sidebar.classList.add("open");
    overlay.classList.add("active");
  });
}
if (sidebarCloseBtn) {
  sidebarCloseBtn.addEventListener("click", function () {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
  });
}
if (overlay) {
  overlay.addEventListener("click", function () {
    sidebar.classList.remove("open");
    overlay.classList.remove("active");
  });
}

loadRecipesFromAPI();
