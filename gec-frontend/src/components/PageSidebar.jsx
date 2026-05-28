import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  User, Target, ShieldCheck, Info, GraduationCap, Network, FileText, Calendar,
  Building2, Book, Bed, Trophy, Activity, Dumbbell, Wifi, Home as HomeIcon,
  Briefcase, Users, ClipboardCheck, Image as ImageIcon, Eye, Video, Clapperboard
} from 'lucide-react';

const PageSidebar = ({ menuType }) => {
  const location = useLocation();
  const currentPath = location.pathname;

  const titles = {
    about: "About Us",
    academics: "Academics",
    facilities: "Facilities",
    placement: "T&P Cell",
    gallery: "Gallery"
  };

  const headerIcons = {
    about: <Info size={20} />,
    academics: <GraduationCap size={20} />,
    facilities: <Building2 size={20} />,
    placement: <Briefcase size={20} />,
    gallery: <ImageIcon size={20} />
  };

  const displayTitle = titles[menuType] || "Menu";
  const DisplayIcon = headerIcons[menuType] || null;

  const menus = {
    about: [
      { name: "Principal's Message", path: "/principal-message", icon: <User size={18} /> },
      { name: "Vision & Mission", path: "/vision-mission", icon: <Target size={18} /> },
      { name: "Administration", path: "/administration", icon: <ShieldCheck size={18} /> }
    ],
    academics: [
      { name: "Departments", path: "/departments", icon: <Network size={18} /> },
      { name: "Syllabus", path: "/syllabus", icon: <FileText size={18} /> },
      { name: "Academic Calendar", path: "/academic-calendar", icon: <Calendar size={18} /> }
    ],
    facilities: [
      { name: "Computer Center", path: "/computer-center", icon: <Network size={18} /> },
      { name: "Central Library", path: "/library", icon: <Book size={18} /> },
      { name: "Hostels", path: "/hostels", icon: <Bed size={18} /> },
      { name: "Sports Facilities", path: "/sports", icon: <Trophy size={18} /> },
      { name: "Medical Facilities", path: "/medical", icon: <Activity size={18} /> },
      { name: "Guest House", path: "/guest-house", icon: <HomeIcon size={18} /> },
      { name: "Gymnasium", path: "/gym", icon: <Dumbbell size={18} /> },
      { name: "Wi-Fi", path: "/wifi", icon: <Wifi size={18} /> }
    ],
    placement: [
      { name: "About Placement", path: "/about-placement", icon: <Info size={18} /> },
      { name: "Placement Brochure", path: "/placement-brochure", icon: <FileText size={18} /> },
      { name: "Placement List", path: "/placement-list", icon: <Users size={18} /> },
      { name: "GATE Record", path: "/gate-record", icon: <ClipboardCheck size={18} /> }
    ],
    gallery: [
      { name: "Image Galleries", path: "/image-gallery", icon: <Eye size={18} /> },
      { name: "Video Galleries", path: "/video-gallery", icon: <Video size={18} /> },
      { name: "Media Galleries", path: "/media-gallery", icon: <Clapperboard size={18} /> }
    ]
  };

  const activeMenu = menus[menuType] || [];

  return (
    <aside className="page-sidebar">
      <div className="sidebar-header">
        <h3>
          {DisplayIcon} {displayTitle}
        </h3>
      </div>
      <ul className="sidebar-menu">
        {activeMenu.map((item, index) => (
          <li key={index}>
            <Link to={item.path} className={`sidebar-link ${currentPath === item.path ? 'active' : ''}`}>
              {item.icon} {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default PageSidebar;