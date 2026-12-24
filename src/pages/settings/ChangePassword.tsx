import { ChangePassword } from '@/components/common/ChangePassword';
import Header from '@/components/common/Header';
import { RootState } from '@/store';
import { useSelector } from 'react-redux';

const ChangePasswordPage = () => {
  const loggedInRoleName = useSelector((state: RootState) => state.user.data?.role.name);

  return (
    <div className="padding">
      <Header title="Change Password" />
      <div className="py-20">
        <ChangePassword
          inputClass="bg-green/10 border-green text-black"
          lableClass="text-black"
          role={loggedInRoleName}
          hideCancelBtn={true}
        />
      </div>
    </div>
  );
};

export default ChangePasswordPage;
