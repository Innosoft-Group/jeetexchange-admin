import { useEffect, useState } from 'react';
import Header from '@/components/common/Header';
import { Modal } from '@/components/common/Modal';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { ContentManagementTab } from '@/types';
import AddBanner from './Modal/AddBanner';
import AddNotification from './Modal/AddNotification';
import { managementTabs } from '@/utils/constent';
import { usePermissions } from '@/context/PermissionContext';

const ContentManagement = () => {
  const [openModal, setOpenModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { hasModuleAccess } = usePermissions();
  const canCreate = hasModuleAccess('ContentManagement', 'create');
  const [activeTab, setActiveTab] = useState<ContentManagementTab | null>(null);

  useEffect(() => {
    const currentTab = managementTabs.find((tab) => tab.path === location.pathname);

    setActiveTab((currentTab || managementTabs[0]) as ContentManagementTab);
    setActiveTab((currentTab || managementTabs[0]) as ContentManagementTab);
  }, [location.pathname]);
  const handleTypeChange = (newType: ContentManagementTab) => {
    // resetPage();
    navigate(newType.path);
    setActiveTab(newType);
  };

  return (
    <div className="padding">
      <Header
        title="Content Management"
        // count={'Manage banners, notifications, support contacts, and data imports'}
        showButton={activeTab?.id === 3 ? false : (canCreate ?? true)}
        buttonLabel={activeTab?.btn || ''}
        onButtonClick={() => setOpenModal(true)}
      />
      <div className="flex gap-1 bg-green3 rounded-xl p-1 w-fit my-6">
        {managementTabs?.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTypeChange(tab)}
            className={`px-4 py-2 text-sm font-medium flex gap-4 rounded-lg transition-all items-center
            ${
              activeTab?.id === tab.id
                ? 'bg-btn-gradient text-white shadow-md'
                : 'text-gray-700 bg-light border border-black'
            }`}
          >
            {tab.img && <img src={tab.img} alt={tab.label} />}
            <h3 className="text-nowrap hidden sm:block"> {tab.label}</h3>
          </button>
        ))}
      </div>
      <Outlet />
      <Modal
        open={openModal}
        onOpenChange={() => setOpenModal(false)}
        title={activeTab?.id === 1 ? 'Add Banner' : activeTab?.id === 2 ? 'Add Notification' : ''}
        closeBtn={<X />}
      >
        {activeTab?.id === 1 && <AddBanner setOpenModal={setOpenModal} />}
        {activeTab?.id === 2 && <AddNotification setOpenModal={setOpenModal} />}
      </Modal>
    </div>
  );
};

export default ContentManagement;
