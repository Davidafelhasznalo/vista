const GetUser = async (id) => {
    try {
        const httpKapcsolat = await fetch(`/api/employee?userId=${id}`);
        if (httpKapcsolat.ok) {
            const dolgozo = await httpKapcsolat.json();
            return dolgozo;
        }
        else {
            console.log("Sikertelen lekérdezés");
        }
    } 
    catch (error) {
        console.log(error);
    }
}

export default GetUser;