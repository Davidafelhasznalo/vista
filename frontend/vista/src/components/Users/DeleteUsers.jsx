const DeleteUser = async (deleteItemId) => {
    try {
        const httpKapcsolat = await fetch('http://localhost:8000/api/deleteuser', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 'dolgozoId': deleteItemId })
        });
        if (httpKapcsolat.ok) {
            console.log("Sikeres törlés!");
            return true;
        }
        console.log("Sikertelen törlés!");
        return false;
    }
    catch (error) {
        console.log(error);
        return false;
    }
}

export default DeleteUser;