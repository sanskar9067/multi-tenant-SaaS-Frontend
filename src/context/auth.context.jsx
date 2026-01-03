import { createContext, useContext, useState, useEffect } from "react";
import {jwtDecode} from "jwt-decode";
import Cookies from "js-cookie";
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState(null);
    useEffect(() => {
        const accessToken = localStorage.getItem('accessToken');
        if(!accessToken) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setAuth(null);
        }
        else {
            try {
                const decoded = jwtDecode(accessToken);
                setAuth(decoded);
            } catch (error) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                setAuth(null);
            }
        }
    }, []);
    return (
        <AuthContext.Provider value={{ auth, setAuth }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};