const SendRegistration = async (registrationData) => {
    try {
        const httpKapcsolat = await fetch('/api/registration', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registrationData)
        });
        const valasz = await httpKapcsolat.json();

        if (httpKapcsolat.ok) {
            return { ok: true, uzenet: valasz.valasz };
        }
        else {
            return { ok: false, uzenet: valasz.valasz || "Sikertelen regisztráció!" };
        }
    }
    catch (error) {
        console.log(error);
        return { ok: false, uzenet: "Nem sikerült kapcsolódni a szerverhez." };
    }
}

export default SendRegistration;
