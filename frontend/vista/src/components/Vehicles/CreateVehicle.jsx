const CreateVehicle = async (jarmuAdatok) => {
    try {
        const httpKapcsolat = await fetch('/api/addvehicle', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jarmuAdatok)
        });
        const result = await httpKapcsolat.json();
        return result;
    } catch (error) {
        console.error(error);
    }
}

export default CreateVehicle;
