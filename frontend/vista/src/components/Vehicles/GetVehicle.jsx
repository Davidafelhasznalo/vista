const GetVehicle = async (id) => {
    try {
        const httpKapcsolat = await fetch(`http://localhost:8000/api/vehicle?vehicleId=${id}`);
        if (httpKapcsolat.ok) {
            const jarmu = await httpKapcsolat.json();
            console.log(httpKapcsolat);
            return jarmu;
        }
        else {
            console.log("Sikertelen lekérdezés");
        }
    } 
    catch (error) {
        console.log(error);
    }
}

export default GetVehicle;
