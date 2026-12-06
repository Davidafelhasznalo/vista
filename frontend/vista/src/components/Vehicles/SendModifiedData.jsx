const SendModifiedData = async (jarmuAdatok) => {
    try {
        // console.log(jarmuAdatok, jarmuAdatok.jarmu_id);
        const httpKapcsolat = await fetch(`/api/modifyvehicle?jarmu_id=${jarmuAdatok.jarmu_id}`, {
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
};

export default SendModifiedData;
