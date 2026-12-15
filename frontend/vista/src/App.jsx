import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/LoginContext.jsx';
import Header from './components/LandingPage/Header.jsx';
import Footer from './components/LandingPage/Footer.jsx';
import Home from './components/LandingPage/Home.jsx';
import Login from './components/Login/Login.jsx';
import Registration from './components/Registration/Registration.jsx';
import Vehicles from './components/Vehicles/Vehicles.jsx';
import Users from './components/Users/Users.jsx';
import ModifyUser from './components/Users/ModifyUser.jsx';
import ModifyVehicle from './components/Vehicles/ModifyVehicle.jsx';
import AddVehicle from './components/Vehicles/AddVehicle.jsx';

function App() {
  return (
    <div>
      <AuthProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <div className="flex flex-1 flex-col">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path='login' element={<Login />} />
              <Route path='registration' element={<Registration />} />
              <Route path='users' element={<Users />} />
              <Route path='users/modify/:id' element={<ModifyUser />} />
              <Route path='vehicles' element={<Vehicles />} />
              <Route path='vehicles/modify/:id' element={<ModifyVehicle />} />
              <Route path="vehicles/add" element={<AddVehicle />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </div>  
  );
}

export default App;