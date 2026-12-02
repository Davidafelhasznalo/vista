const GetUsers = async () => {
    try {
        const httpKapcsolat = await fetch('/api/users');
        if (httpKapcsolat.ok) {
            const dolgozok = await httpKapcsolat.json();
            return dolgozok;
        }
        else {
            console.log("Sikertelen lekérdezés");
        }
    } 
    catch (error) {
        console.log(error);
    }
}

export default GetUsers;
