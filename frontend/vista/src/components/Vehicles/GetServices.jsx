const GetServices = async () => {
    try {
        const httpKapcsolat = await fetch('/api/services');
        if (httpKapcsolat.ok) {
            const szervizek = await httpKapcsolat.json();
            return szervizek;
        }
        else {
            console.log("Sikertelen lekérdezés");
        }
    } 
    catch (error) {
        console.log(error);
    }
}

export default GetServices;
