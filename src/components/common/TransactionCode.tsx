import Text from '@/utils/responsiveText';
import { Button } from '../ui/button';
import { ArrowLeft, Copy } from 'lucide-react';
import { copyToClipboard, getErrorMessage, showToastMessage } from '@/utils';
import { useUpdateTransactionCodeMutation } from '@/store/api/DownlineApi';
import { useNavigate } from 'react-router-dom';

const TransactionCode = () => {
  const password = localStorage.getItem('transactionCode');
  const imagekit = import.meta.env.VITE_IMAGEKIT_URL;

  const [updateTransactionCode, { isLoading, isSuccess, isError, data }] =
    useUpdateTransactionCodeMutation();
  const navigate = useNavigate();

  const handleClick = async () => {
    try {
      const response = await updateTransactionCode().unwrap();
      if (response?.success) {
        localStorage.removeItem('transactionCode');
        navigate('/dashboard');
      }
    } catch (error) {
      showToastMessage('error', getErrorMessage(error));
    }
  };

  const texts = {
    en: {
      successMessage: 'Success! Your password has been updated successfully.',
      transactionPassword: 'Your transaction password is',
      passwordReminder:
        'Please remember this transaction password. All transactions on the website will now require this password. Do not share it with anyone.',
      thanksTeam: 'Thank you, Team JeetExchange',
    },
    hi: {
      successMessage: 'Success! आपका पासवर्ड सफलतापूर्वक अपडेट हो गया है।',
      transactionPassword: 'आपका लेनदेन पासवर्ड है',
      passwordReminder:
        'कृपया इस लेनदेन पासवर्ड को याद रखें। अब से वेबसाइट पर सभी लेनदेन केवल इसी पासवर्ड के माध्यम से किए जा सकते हैं। इस पासवर्ड को किसी के साथ साझा न करें।',
      thanksTeam: 'धन्यवाद, टीम JeetExchange',
    },
  };

  return (
    <>
      <header className="h-20 bg-[#072C50] flex justify-between items-center p-5">
        <img src="/images/jeetexchange-logo.png" className="w-[255px]" alt="" />
        <Button onClick={() => handleClick()} className="text-white font-bold gap-2">
          <ArrowLeft size={18} /> Back
        </Button>
      </header>
      <div className="flex-center flex-col gap-3 p-4 text-center">
        <img
          src={`${imagekit}/key.png`}
          alt="Key icon"
          className="max-h-[50dvh] max-w-[50dvh] mx-auto"
        />

        <Text min={50} max={60} as="h2" className="font-bold text-green flex-center gap-4 ">
          {password}{' '}
          <Copy
            size={40}
            className="text-black cursor-pointer"
            onClick={() => copyToClipboard(String(password))}
          />
        </Text>

        {/* --- English Text --- */}
        <Text min={18} max={24} as="h3" className="text-green font-semibold">
          {texts.en.successMessage}
        </Text>
        <Text min={12} max={16} as="h3">
          {texts.en.transactionPassword}{' '}
          <span className="text-green font-semibold">{password}</span>
        </Text>
        <Text min={12} max={14} as="p" className="px-4">
          {texts.en.passwordReminder}
        </Text>
        <Text min={12} max={18} as="h3">
          {texts.en.thanksTeam}
        </Text>

        {/* --- Hindi Text --- */}
        <Text min={18} max={24} as="h3" className="text-green font-semibold pt-4">
          {texts.hi.successMessage}
        </Text>
        <Text min={12} max={16} as="h3">
          {texts.hi.transactionPassword}{' '}
          <span className="text-green font-semibold">{password}</span>
        </Text>
        <Text min={12} max={14} as="p" className="px-4">
          {texts.hi.passwordReminder}
        </Text>
        <Text min={12} max={18} as="h3">
          {texts.hi.thanksTeam}
        </Text>
      </div>
    </>
  );
};

export default TransactionCode;
