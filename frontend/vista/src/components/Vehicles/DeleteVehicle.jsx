const DeleteVehicle = async (deleteItemId) => {
    try {
        console.log('deleteItemId');
        const httpKapcsolat = await fetch('http://localhost:8000/api/deletevehicle', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'   
            },
            body: JSON.stringify({ 'jarmuId' : deleteItemId })
        });
        if (httpKapcsolat.ok) {
            const valasz = await httpKapcsolat.json();
            console.log("Sikeres törlés!");
            console.log(valasz);
        }
        else {
            console.log("Sikertelen törlés!");
        }
    } 
    catch (error) {
        console.log(error);
    }
}

export default DeleteVehicle;
