const GetParkingSpots = async () => {
    try {
        const httpKapcsolat = await fetch('/api/parking-spots');
        if (httpKapcsolat.ok) {
            const helyek = await httpKapcsolat.json();
            return helyek;
        }
        else {
            return [];
        }
    }
    catch (error) {
        console.log(error);
        return [];
    }
}

export default GetParkingSpots;
