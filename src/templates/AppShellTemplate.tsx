import { useState } from 'react';
import type { ReactNode } from 'react';
import type { MenuProps } from 'antd';
import { Layout, Menu, theme, Drawer } from 'antd';
import { Header as CustomHeader } from '../components/organisms/Header/Header';
import type { HeaderMenuItem } from '../components/organisms/Header/Header';
import { useMobile } from '../hooks/useMobile';

const { Content, Footer } = Layout;

interface AppShellTemplateProps {
  logo?: ReactNode;
  menuItems: MenuProps['items'];
  desktopMenuItems?: HeaderMenuItem[];
  loginAction?: ReactNode;
  selectedKeys?: string[];
  footer?: ReactNode;
  children: ReactNode;
}

// Template: esqueleto de layout reutilizable entre páginas — no conoce
// el contenido, eso lo aporta cada page.
export const AppShellTemplate = ({
  logo,
  menuItems,
  desktopMenuItems,
  loginAction,
  selectedKeys,
  footer,
  children,
}: AppShellTemplateProps) => {
  const { isMobile } = useMobile();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <CustomHeader
        logo={logo}
        desktopMenuItems={desktopMenuItems}
        loginAction={loginAction}
        selectedKeys={selectedKeys}
        onMenuClick={() => setIsDrawerOpen(true)}
      />

      <Drawer
        open={isDrawerOpen}
        title="Menu"
        placement="left"
        onClose={() => setIsDrawerOpen(false)}
        styles={{ body: { padding: 0 } }}
      >
        <Menu
          theme="dark"
          mode="inline"
          items={menuItems}
          selectedKeys={selectedKeys}
          style={{ height: '100%', borderRight: 0 }}
          onClick={() => setIsDrawerOpen(false)}
        />
      </Drawer>

      {/* Misma estructura que powers-ui: contenedor blanco sobre el fondo gris del Layout */}
      <div style={{ padding: isMobile ? '0 10px' : '0 48px' }}>
        <Layout
          style={{
            padding: isMobile ? '12px 0' : '24px 0',
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Content style={{ padding: isMobile ? '0 10px' : '0 24px', minHeight: '80vh' }}>{children}</Content>
        </Layout>
      </div>
      <Footer style={{ textAlign: 'center' }}>{footer}</Footer>
    </Layout>
  );
};
