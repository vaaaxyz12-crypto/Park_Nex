import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ParkingProvider } from './contexts/ParkingContext';

// Components
import BottomNav from './components/BottomNav';
import AdminBottomNav from './components/AdminBottomNav';
import GlobalBanner from './components/GlobalBanner';
import NotificationBell from './components/NotificationBell';

// User Screens
import SplashScreen from './screens/user/SplashScreen';
import LoginScreen from './screens/user/LoginScreen';
import RegisterScreen from './screens/user/RegisterScreen';
import MapScreen from './screens/user/MapScreen';
import SlotSelectionScreen from './screens/user/SlotSelectionScreen';
import BookingScreen from './screens/user/BookingScreen';
import PaymentScreen from './screens/user/PaymentScreen';
import PaymentSuccessScreen from './screens/user/PaymentSuccessScreen';
import MyBookingsScreen from './screens/user/MyBookingsScreen';
import ExitPayScreen from './screens/user/ExitPayScreen';
import NotificationsScreen from './screens/user/NotificationsScreen';
import ProfileScreen from './screens/user/ProfileScreen';

// Admin Screens
import AdminDashboardScreen from './screens/admin/AdminDashboardScreen';
import GateScreen from './screens/admin/GateScreen';

// --- Guards ---
const PublicRoute = ({ children }) => {
    const { isAuthenticated, isAdmin } = useAuth();
    if (isAuthenticated) {
        return <Navigate to={isAdmin ? "/admin" : "/map"} replace />;
    }
    return children;
};

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, isAdmin } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (isAdmin) return <Navigate to="/admin" replace />;
    return children;
};

const AdminRoute = ({ children }) => {
    const { isAuthenticated, isAdmin } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (!isAdmin) return <Navigate to="/map" replace />;
    return children;
};

// --- App Shell / Layout ---
const AppLayout = ({ children }) => {
    const { isAuthenticated } = useAuth();
    return (
        <div className="mx-auto max-w-[420px] min-h-screen bg-neutral-950 text-white relative shadow-2xl overflow-x-hidden">
            {isAuthenticated && <GlobalBanner />}

            {children}

            {isAuthenticated && <BottomNav />}
            {isAuthenticated && <AdminBottomNav />}
        </div>
    );
};

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, errorStr: '' };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, errorStr: error.toString() };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="p-10 pt-20 bg-black min-h-screen text-red-500 font-mono text-sm z-[9999] absolute inset-0 overflow-y-auto">
                    <h1 className="text-2xl font-bold mb-4">REACT CRASH</h1>
                    <p className="whitespace-pre-wrap">{this.state.errorStr}</p>
                </div>
            );
        }
        return this.props.children;
    }
}

export default function App() {
    return (
        <AuthProvider>
            <ParkingProvider>
                <BrowserRouter>
                    <AppLayout>
                        <ErrorBoundary>
                            <Routes>
                                {/* Public */}
                                <Route path="/" element={<SplashScreen />} />
                                <Route path="/login" element={<PublicRoute><LoginScreen /></PublicRoute>} />
                                <Route path="/register" element={<PublicRoute><RegisterScreen /></PublicRoute>} />

                                {/* Protected (User) */}
                                <Route path="/map" element={<ProtectedRoute><MapScreen /></ProtectedRoute>} />
                                <Route path="/slots" element={<ProtectedRoute><SlotSelectionScreen /></ProtectedRoute>} />
                                <Route path="/booking" element={<ProtectedRoute><BookingScreen /></ProtectedRoute>} />
                                <Route path="/payment" element={<ProtectedRoute><PaymentScreen /></ProtectedRoute>} />
                                <Route path="/payment-success" element={<ProtectedRoute><PaymentSuccessScreen /></ProtectedRoute>} />
                                <Route path="/my-bookings" element={<ProtectedRoute><MyBookingsScreen /></ProtectedRoute>} />
                                <Route path="/exit-pay" element={<ProtectedRoute><ExitPayScreen /></ProtectedRoute>} />
                                <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />

                                {/* Accessible to both User and Admin */}
                                <Route path="/notifications" element={<AuthWrapper><NotificationsScreen /></AuthWrapper>} />

                                {/* Gate (Both User & Admin need it? Requirement says: "GateScreen accessible to both admin and regular users from the QR modal.") */}
                                {/* Wait, if it's both, we just need isAuthenticated */}
                                <Route path="/gate" element={
                                    <AuthWrapper>
                                        <GateScreen />
                                    </AuthWrapper>
                                } />

                                {/* Admin */}
                                <Route path="/admin" element={<AdminRoute><AdminDashboardScreen /></AdminRoute>} />

                                {/* Fallback */}
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </ErrorBoundary>
                    </AppLayout>
                </BrowserRouter>
            </ParkingProvider>
        </AuthProvider>
    );
}

// Wrapper for Gate allowing both
const AuthWrapper = ({ children }) => {
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return children;
};
