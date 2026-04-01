/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import CallTherapist from './pages/CallTherapist';
import CopingMechanisms from './pages/CopingMechanisms';
import Feelings from './pages/Feelings';
import Home from './pages/Home';
import LicensedTherapist from './pages/LicensedTherapist';
import PeerVolunteer from './pages/PeerVolunteer';
import Profile from './pages/Profile';
import Studies from './pages/Studies';
import TextTherapist from './pages/TextTherapist';
import VolunteerApplication from './pages/VolunteerApplication';
import SleepTracker from './pages/SleepTracker';
import EmotionDiscovery from './pages/EmotionDiscovery';
import HabitTracker from './pages/HabitTracker';
import __Layout from './Layout.jsx';


export const PAGES = {
    "CallTherapist": CallTherapist,
    "CopingMechanisms": CopingMechanisms,
    "Feelings": Feelings,
    "Home": Home,
    "LicensedTherapist": LicensedTherapist,
    "PeerVolunteer": PeerVolunteer,
    "Profile": Profile,
    "Studies": Studies,
    "TextTherapist": TextTherapist,
    "VolunteerApplication": VolunteerApplication,
    "SleepTracker": SleepTracker,
    "EmotionDiscovery": EmotionDiscovery,
    "HabitTracker": HabitTracker,
}


export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};