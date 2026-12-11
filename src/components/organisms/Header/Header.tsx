import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Layout } from "antd";
import { Menu as MenuIcon } from "lucide-react";
import './Header.scss';
import { useMobile } from "../../../hooks/useMobile";

interface HeaderProps {
  logo?: ReactNode;
  desktopMenuItems?: HeaderMenuItem[];
  loginAction?: ReactNode;
  selectedKeys?: string[];
  onMenuClick?: () => void;
}

export interface HeaderMenuItem {
  key: string;
  icon?: ReactNode;
  label: ReactNode;
}

// Barra superior con el Layout.Header de antd (navy, 64px), igual que el resto de apps de Balfour
export const Header = ({ logo, desktopMenuItems, loginAction, selectedKeys, onMenuClick }: HeaderProps) => {

  const { isMobile } = useMobile();

  return (
    <Layout.Header className="app-header">
      <div className="header-navigation">
        <div className="header-brand">
          {isMobile && onMenuClick && (
            <button
              type="button"
              onClick={onMenuClick}
              className="mobile-menu-btn"
              aria-label="Open menu"
            >
              <MenuIcon size={22} />
            </button>
          )}
          <Link to="/" className="header-home-link" aria-label="Balfour - My Orders">
            {logo}
          </Link>
        </div>
        {!isMobile && (
          <nav className="header-menu" aria-label="Main navigation">
            {desktopMenuItems?.map(item => (
              <span
                key={item.key}
                className={`header-menu-item ${selectedKeys?.includes(item.key) ? 'is-selected' : ''}`}
              >
                {item.icon}
                {item.label}
              </span>
            ))}
          </nav>
        )}
      </div>
      {!isMobile && loginAction && (
        <div className="header-login-action">{loginAction}</div>
      )}
    </Layout.Header>
  );
};
