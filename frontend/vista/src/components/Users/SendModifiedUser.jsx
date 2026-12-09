const SendModifiedUser = async (dolgozoAdatok) => {
    try {
        const httpKapcsolat = await fetch('/api/modifyuser', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dolgozoAdatok)
        });
        const valasz = await httpKapcsolat.json();
        return { ok: httpKapcsolat.ok, uzenet: valasz.valasz };
    } 
    catch (error) {
        console.error(error);
        return { ok: false, uzenet: "Nem sikerült kapcsolódni a szerverhez." };
    }
};

export default SendModifiedUser;