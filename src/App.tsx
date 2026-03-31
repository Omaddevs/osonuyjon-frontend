import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import CreateListingPage from './pages/CreateListingPage'
import HomePage from './pages/HomePage'
import ListingListPage from './pages/ListingListPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import PropertyDetailPage from './pages/PropertyDetailPage'
import ReelsPage from './pages/ReelsPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/reels" element={<ReelsPage />} />
          <Route path="/elonlar/:tur" element={<ListingListPage />} />
          <Route path="/kirish" element={<LoginPage />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/elon-berish" element={<CreateListingPage />} />
          <Route path="/mulk/:id" element={<PropertyDetailPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
