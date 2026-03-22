let removedCount = 0;

const startDate = new Date('2023-11-01'); // The starting date
const endDate = new Date('2023-11-15'); // The end date

function getFilteredRows() {
    const rows = document.querySelectorAll('table tbody tr[data-panel]:not(:first-child)');
    return Array.from(rows).filter(row => {
        const dateCell = row.querySelector('td:nth-child(1)');
        if (!dateCell) return false;
        const rawDate = dateCell.textContent.trim();
        const rowDate = new Date(rawDate.replace(',', ''));
        return rowDate >= startDate && rowDate <= endDate;
    });
}

async function removeGame(id) {
    console.log(`Removing game with ID ${id}...`);
    try {
        const response = await fetch('https://store.steampowered.com/account/removelicense', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: `sessionid=${encodeURIComponent(g_sessionID)}&packageid=${encodeURIComponent(id)}`
        });
        if (response.ok) {
            const data = await response.json();
            if (data.success) {
                removedCount++;
                console.log(`Game with ID ${id} removed successfully. Total games removed: ${removedCount}`);
            } else {
                console.log(`Failed to remove game with ID ${id}.`);
            }
        } else {
            console.log(`Failed to remove game with ID ${id}. Status: ${response.status} - ${response.statusText}`);
        }
    } catch (error) {
        console.error(`Error while removing game with ID ${id}:`, error);
    }
}

function extractIdFromLink(link) {
    const match = link.match(/RemoveFreeLicense\(\s*(\d+)\s*,/);
    return match ? match[1] : null;
}

function countRemovableGames(filteredRows) {
    const removeLinks = filteredRows.flatMap(row =>
        Array.from(row.querySelectorAll('a[href^="javascript:RemoveFreeLicense"]'))
    );
    console.log(`Total removable games: ${removeLinks.length}`);
    return removeLinks.length;
}

async function removeGames() {
    const filteredRows = getFilteredRows();
    const totalGames = countRemovableGames(filteredRows);

    const intervalID = setInterval(() => {
        console.log(`Games removed: ${removedCount} of ${totalGames}`);
        if (removedCount >= totalGames) {
            clearInterval(intervalID);
        }
    }, 1000);

    const removeLinks = filteredRows.flatMap(row =>
        Array.from(row.querySelectorAll('a[href^="javascript:RemoveFreeLicense"]'))
    );

    for (const link of removeLinks) {
        const id = extractIdFromLink(link.href);
        if (id) {
            await removeGame(id);
            await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
            console.log(`Failed to extract ID from link: ${link.href}`);
        }
    }

    console.log(`All games removed. Total games removed: ${removedCount}`);
}

// You will then want to call the following function:
//removeGames();
