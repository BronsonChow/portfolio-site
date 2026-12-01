const cardContainer = document.querySelector('.card-container');
const wahapediaURL = "https://wahapedia.ru/wh40k10ed/factions/";

const customArmy =
[
    {id: 94, url: "space-marines/Chaplain-On-Bike"},
    {id: 704, url: "astra-militarum/Banesword"},
    {id: 1174, url: "space-marines/Chaplain"},
    {id: 1558, url: "adeptus-custodes/Aquilon-Custodians"},
    {id: 1396, url: "astra-militarum/Tech-Priest-Enginseer" },
    {id: 3944, url: "astra-militarum/Rogal-Dorn-Commander" },
    {id: 2617, url: "astra-militarum/Rogal-Dorn-Battle-Tank" },
    {id: 3989, url: "astra-militarum/Shadowsword" },
];

function getArmyKey()
{
    return customArmy.map((unit) => unit.id).sort((a, b) => a - b).join(",");
}

function isCacheValid()
{
    return localStorage.getItem("cachedUnits") !== null
        && localStorage.getItem("cachedArmyKey") === getArmyKey();
}

async function getSecureData()
{
    if (isCacheValid())
    {
        console.log("Loading units from localstorage.");
        displayArmy();
        return;
    }
    console.log("Cached units missing or out of date, fetching from API.");
    try
    {
        const response = await fetch('/api/csc-436/lab-1/units');
        if (!response.ok)
        {
            throw new Error(`Function returned ${response.status}: ${await response.text()}`);
        }
        
        const data = await response.json();
        console.log("Successfully fetched data:", data);
        try
        {
            const matchLocalArmy = data.values.filter((row) => customArmy.some((unit) => unit.id === parseInt(row[0])));
            
            console.log("Storing data in localstorage.");
            localStorage.setItem("cachedUnits", JSON.stringify(matchLocalArmy));
            localStorage.setItem("cachedArmyKey", getArmyKey());
            console.log(`Successfully stored ${matchLocalArmy.length} local units in localstorage.`);
        } catch (error) {
            console.error("Error storing data in localStorage:", error);
        }

        displayArmy();
    } catch (error) {
        console.error("Error calling function:", error);
    }
}
function displayArmy()
{
    const matchedArmy = JSON.parse(localStorage.getItem("cachedUnits")) || [];

    matchedArmy.forEach((row, index) => {
        const unitCard = document.createElement('article');
        unitCard.className = 'unit-card';
        // console.log(`Displaying data for row ${index}:`, row);

        const armyEntry = customArmy.find((unit) => unit.id === parseInt(row[0]));
        const unitLink = armyEntry
            ? `<a href="${wahapediaURL}${armyEntry.url}" target="_blank" rel="noopener">View ${row[2] || "unit"} on Wahapedia</a>`
            : "No Wahapedia link available.";

        unitCard.innerHTML =
        `
        <div class="unit-row">
            <h3 class="unit-name">${row[2] || "N/A"}</h3><i class="fa fa-book unit-toggle" role="button" tabindex="0" aria-expanded="false" aria-label="Show unit details"></i>
            <p>${row[3] || "N/A"}</p>
            <p>${row[4] || "N/A"}</p>
            <p>${row[5] || "N/A"}</p>
            <p>${row[6] || "N/A"}</p>
            <p>${row[8] || "N/A"}</p>
        </div>
        <div class="unit-details">
            <div>
                <p>${unitLink}</p>
            </div>
        </div>
        `;

        cardContainer.appendChild(unitCard);
    });
}

function toggleUnitDetails(icon)
{
    const details = icon.closest('.unit-card').querySelector('.unit-details');
    if (!details) return;

    const isOpen = details.classList.toggle('open');
    icon.setAttribute('aria-expanded', isOpen);
}

// One delegated listener handles every card, including ones added later
cardContainer.addEventListener('click', (event) => {
    const icon = event.target.closest('.unit-toggle');
    if (icon) toggleUnitDetails(icon);
});
cardContainer.addEventListener('keydown', (event) => {
    const icon = event.target.closest('.unit-toggle');
    if (icon && (event.key === 'Enter' || event.key === ' '))
    {
        event.preventDefault();
        toggleUnitDetails(icon);
    }
});

getSecureData();
