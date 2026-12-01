const cardContainer = document.querySelector('.card-container');

const customArmy =
[
    1558,
    704,
    1174,
    94
];

async function getSecureData()
{
    if (localStorage.getItem("cachedUnits"))
    {
        console.log("Loading units from localstorage.");
        displayArmy();
        return;
    }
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
            const matchLocalArmy = data.values.filter((row) => customArmy.includes(parseInt(row[0])));
            
            console.log("Storing data in localstorage.");
            localStorage.setItem("cachedUnits", JSON.stringify(matchLocalArmy));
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
                <p>Details for ${row[2] || "N/A"}</p>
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
