import styles from './Header.module.css';

// Let's use an icon for the logo again, consistency is key!
import { FiShield } from 'react-icons/fi';

export default function Header() {
    return (
        <header className={styles.header}>
            {/* 1. Logo Section - This should be a link to the homepage */}
            <a href="/" className={styles.logoContainer}>
                <FiShield className={styles.logoIcon} />
                <span className={styles.logoText}>AI SmartScan</span>
            </a>


            {/* 2. Navigation Section */}
            <nav className={styles.navigation}>
                {/* <a href="/reports" className={styles.navLink}>Reports</a>
                <a href="/about" className={styles.navLink}>About</a> */}
                {/* You could add more links here in the future */}
            </nav>
        </header>
    );
}