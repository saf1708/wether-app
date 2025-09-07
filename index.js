const userTab = document.querySelector(".yourWeather");
const searchTab = document.querySelector(".SearchWeather");
const userContainer = document.querySelector(".weather_detail");

const grantAccessContainer = document.querySelector(".grantPermission");
const searchForm = document.querySelector(".searchWeatherdata");
const lodingScreen = document.querySelector(".loader")

const API_key = "d23566b43b1b9d99d7b60de8aefb424b";
let currentTab = userTab;
currentTab.classList.add("tab");

getfromSessionStorage();

function switchTab(clickedTab){
    if(clickedTab != currentTab){
        currentTab.classList.remove("tab");
        currentTab = clickedTab;
        currentTab.classList.add("tab");
        if(!searchForm.classList.contains("active")){
            searchForm.classList.add("active")
            grantAccessContainer.classList.remove("active");
            userContainer.classList.remove("active");
        }
        else{
            searchForm.classList.remove("active");
            userContainer.classList.remove("active");
            //now we are in your weather Tab , there should be weather details vivsible, 
            //so let's check local storage first , if we have save them there
            getfromSessionStorage();
        }
    }
}

userTab.addEventListener("click" ,()=>{
    switchTab(userTab);
});

searchTab.addEventListener("click" ,()=>{
    switchTab(searchTab);
});


function getfromSessionStorage(){
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if(!localCoordinates){
        grantAccessContainer.classList.add("active");
    }
    else{
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const {lat, lon} = coordinates;
    grantAccessContainer.classList.remove("active");
    lodingScreen.classList.add("activ");
    
    
    try{
        const resoponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_key}&units=metric`);

        let  data = await resoponse.json();
        lodingScreen.classList.remove("active");
        userContainer.classList.add("active");
        renderWeatherInfo(data);

    }
    catch(err){
        lodingScreen.classList.remove("active");
       let errMsg =  document.createElement("p");
        errMsg.textContent = "data not found";
        grantAccessContainer.appendChild(errMsg);
    }
}

function renderWeatherInfo(weatherInfo){
    const cityName = document.querySelector(".place")
    const countryIcon = document.querySelector('.countryIcon')
    const desc = document.querySelector(".airCdn");
    const weatherIcon = document.querySelector(".weatherIcon")
    const temp = document.querySelector(".tempp")
    const windSpeed = document.querySelector(".windspeedd")
    const humidity = document.querySelector(".humidityy")
    const cloudiness = document.querySelector(".cloudiness")

    cityName.innerText = weatherInfo?.name;
    countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
    desc.innerText = weatherInfo?.weather?.[0]?.description;
    weatherIcon.src = `https://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
    temp.innerText = `${weatherInfo?.main?.temp} °C`;
    windSpeed.innerText = `${weatherInfo?.wind?.speed} m/s`;
    humidity.innerText = `${weatherInfo?.main?.humidity} %`;
    cloudiness.innerText = `${weatherInfo?.clouds?.all} %`;

}

function getLocation(){
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition)
    }
    else{
        alert('GeoLocation support unavailable')
    }

}
function showPosition(position){
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude
    }
    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates)
}
const grantAccessBtn = document.querySelector(".grantAccess");
grantAccessBtn.addEventListener("click", getLocation);

let serachInput = document.querySelector(".searchplace");
searchForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    let cityName = serachInput.value;
    if(cityName ===""){
        return;
    }
    else{
        fetchSearchWeatherInfo(cityName)
    }

})

async function fetchSearchWeatherInfo(city){
    lodingScreen.classList.add("active");
    userContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");
    
    try{
        const resoponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_key}&units=metric`);
        const data  = await resoponse.json();
        lodingScreen.classList.remove("active");
        userContainer.classList.add("active");
        renderWeatherInfo(data);

        if (data.cod === "404") {
            // hide weather details
            userContainer.classList.remove("active");

            

            // show error message
            let msg = document.createElement("p");
            msg.textContent = "City not found";
            msg.classList.add("error-msg");
            searchForm.appendChild(msg);

            searchForm.insertAdjacentElement("afterend", msg);

        } else {
            // valid data → show weather
            userContainer.classList.add("active");

            // remove error if present
            const oldMsg = document.querySelector(".error-msg");
            if (oldMsg) oldMsg.remove();

            renderWeatherInfo(data);
        }
    }
    catch(err){ 
        userContainer.classList.remove("active")

        let msg = document.createElement("p");
        msg.textContent = "City not found";
        searchWeatherdata.appendChild(msg);
    }
}