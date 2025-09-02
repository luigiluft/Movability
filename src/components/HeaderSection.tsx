import Header from './Header';
import { useSyncedCMSContent } from '@/hooks/useSyncedCMSContent';

const HeaderSection = () => {
  const { headerData, loading } = useSyncedCMSContent();

  if (loading) {
    return <Header />;
  }

  return (
    <Header 
      searchPlaceholder={headerData.searchPlaceholder}
      languageDisplay={headerData.languageDisplay}
      loginButtonText={headerData.loginButtonText}
      showAdminLink={headerData.showAdminLink}
      showLanguage={headerData.showLanguage}
    />
  );
};

export default HeaderSection;