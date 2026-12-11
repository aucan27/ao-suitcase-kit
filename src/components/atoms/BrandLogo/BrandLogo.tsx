import balfourLogo from '../../../assets/balfour-logo.png';
import balfourLogoMobile from '../../../assets/balfour-logo-mobile.png';
import './BrandLogo.scss';

// Átomo: logo de Balfour (versión blanca, pensada para fondos oscuros).
// En móvil se usa la versión compacta.
export const BrandLogo = () => (
    <picture className="brand-logo">
        <source media="(max-width: 750px)" srcSet={balfourLogoMobile} />
        <img src={balfourLogo} alt="Balfour" />
    </picture>
);
