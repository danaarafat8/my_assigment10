const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");

// قراءة عمليات البحث من التخزين المحلي
let history = JSON.parse(localStorage.getItem("cities")) || [];

// عرض عمليات البحث الأخيرة
function showHistory() {

    historyList.innerHTML = "";

    history.forEach(city => {

        let button = document.createElement("button");

        button.className = "history-item";
        button.innerText = city;

        button.onclick = function () {
            cityInput.value = city;
            getWeather();
        };

        historyList.appendChild(button);

    });
}

// حفظ المدينة في التخزين المحلي
function saveHistory(city) {

    history = history.filter(item =>
        item.toLowerCase() !== city.toLowerCase()
    );

    history.unshift(city);

    history = history.slice(0, 5);

    localStorage.setItem("cities", JSON.stringify(history));

    showHistory();
}

// البحث عن الطقس
async function getWeather() {

    let city = cityInput.value.trim();

    if (city === "") {
        message.innerText = "يرجى كتابة اسم المدينة";
        return;
    }

    message.innerText = "جاري البحث...";
    weatherResult.innerHTML = "";

    try {

        // البحث عن المدينة
        const locationResponse = await fetch(
            https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json
        );

        const locationData = await locationResponse.json();

        if (!locationData.results) {
            message.innerText = "لم يتم العثور على المدينة";
            return;
        }

        const location = locationData.results[0];

        // جلب بيانات الطقس
        const weatherResponse = await fetch(
            https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code
        );

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // تحديد حالة الطقس
        let icon = "☁️";
        let description = "غائم";

        if (current.weather_code === 0) {
            icon = "☀️";
            description = "مشمس";
        } else if (current.weather_code <= 2) {
            icon = "🌤️";
            description = "غائم جزئياً";
        } else if (current.weather_code === 3) {
            icon = "☁️";
            description = "غائم";
        } else if (current.weather_code <= 48) {
            icon = "🌫️";
            description = "ضباب";
        } else if (current.weather_code <= 67) {
            icon = "🌧️";
            description = "ممطر";
        } else if (current.weather_code <= 77) {
            icon = "❄️";
            description = "ثلوج";
        } else if (current.weather_code <= 82) {
            icon = "🌦️";
            description = "زخات مطر";
        } else {
            icon = "⛈️";
            description = "عواصف رعدية";
        }

        // عرض النتيجة
        weatherResult.innerHTML = 
            <div class="weather-card">

                <h2>${location.name}</h2>

                <div class="weather-icon">${icon}</div>

                <div class="temperature">
                    ${current.temperature_2m}°C
                </div>

                <p>${description}</p>

                <p>الرطوبة: ${current.relative_humidity_2m}%</p>

                <p>سرعة الرياح: ${current.wind_speed_10m} كم/س</p>

            </div>
        ;

        message.innerText = "";

        // حفظ المدينة
        saveHistory(location.name);

    } catch (error) {

        message.innerText = "حدث خطأ، تأكد من اتصال الإنترنت";

    }
}

// الضغط على زر البحث
searchBtn.addEventListener("click", getWeather);

// البحث عند الضغط على Enter
cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }
    });

// عرض سجل البحث المحفوظ
showHistory();