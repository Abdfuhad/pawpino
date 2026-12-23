import { createBrowserRouter, type RouteObject } from 'react-router'
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { SignUpPage } from '@/features/auth/SignUpPage'
import { CareCardPage } from '@/features/onboarding/CareCardPage'
import { FamilyPage } from '@/features/family/FamilyPage'
import { JoinPage } from '@/features/family/JoinPage'
import { AddPetPage } from '@/features/pets/AddPetPage'
import { EditPetPage } from '@/features/pets/EditPetPage'
import { TodayPage } from '@/features/today/TodayPage'
import { WalkDonePage } from '@/features/walks/WalkDonePage'
import { WalkPage } from '@/features/walks/WalkPage'
import { MoodCheckInPage } from '@/features/mood/MoodCheckInPage'
import { StreakPage } from '@/features/streak/StreakPage'
import { DocumentsPage } from '@/features/health/DocumentsPage'
import { HealthPage } from '@/features/health/HealthPage'
import { VaccinesPage } from '@/features/health/VaccinesPage'
import { VetVisitsPage } from '@/features/health/VetVisitsPage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { EmergencyCardPage } from '@/features/profile/EmergencyCardPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { ShareCardPage } from '@/features/profile/ShareCardPage'
import { TipDetailPage } from '@/features/tips/TipDetailPage'
import { TipsPage } from '@/features/tips/TipsPage'
import { AgeStep } from '@/features/onboarding/AgeStep'
import { GoalsStep } from '@/features/onboarding/GoalsStep'
import { IntroPage } from '@/features/onboarding/IntroPage'
import { PetStep } from '@/features/onboarding/PetStep'
import { WelcomePage } from '@/features/onboarding/WelcomePage'
import { FullScreen } from './routes/FullScreen'
import { RedirectIfAuthed } from './routes/RedirectIfAuthed'
import { RequireAuth } from './routes/RequireAuth'
import { TabsLayout } from './routes/TabsLayout'


export const routes: RouteObject[] = [
  {
    element: <RedirectIfAuthed />,
    children: [
      { path: '/', element: <WelcomePage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignUpPage /> },
    ],
  },
  { path: '/forgot', element: <ForgotPasswordPage /> },
  {
    element: <FullScreen />,
    children: [
      { path: '/intro', element: <IntroPage /> },
      { path: '/setup/pet', element: <PetStep /> },
      { path: '/setup/age', element: <AgeStep /> },
      { path: '/setup/goals', element: <GoalsStep /> },
      { path: '/share/:petId', element: <ShareCardPage /> },
      { path: '/join/:token', element: <JoinPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <TabsLayout />,
        children: [
          { path: '/today', element: <TodayPage /> },
          { path: '/health', element: <HealthPage /> },
          { path: '/tips', element: <TipsPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
      {
        element: <FullScreen />,
        children: [
          { path: '/setup/card', element: <CareCardPage /> },
          { path: '/walk', element: <WalkPage /> },
          { path: '/walk/done/:walkId', element: <WalkDonePage /> },
          { path: '/mood', element: <MoodCheckInPage /> },
          { path: '/streak', element: <StreakPage /> },
          { path: '/health/vaccines', element: <VaccinesPage /> },
          { path: '/health/visits', element: <VetVisitsPage /> },
          { path: '/health/documents', element: <DocumentsPage /> },
          { path: '/tips/:slug', element: <TipDetailPage /> },
          { path: '/profile/emergency', element: <EmergencyCardPage /> },
          { path: '/profile/family', element: <FamilyPage /> },
          { path: '/notifications', element: <NotificationsPage /> },
          { path: '/pets/new', element: <AddPetPage /> },
          { path: '/pets/:petId/edit', element: <EditPetPage /> },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(routes)
