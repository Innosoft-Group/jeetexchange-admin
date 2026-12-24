import { useState, useMemo, useCallback } from 'react';
import { subDays } from 'date-fns';
import { useDebounce } from '@/hooks/debounce';
import { skipToken } from '@reduxjs/toolkit/query';
import { useSearchParams } from 'react-router-dom';
import { DateRange } from '@/components/common/DateRangePicker';
import {
  useGetActiveUsersReportQuery,
  useGetDepositReportsQuery,
  useGetIdleUsersReportQuery,
  useGetLoginReportQuery,
  useGetSignUpReportQuery,
  useGetWithdrawReportQuery,
} from '@/store/api/businessReportApi';
import { showToastMessage, useRefresh } from '@/utils';
import { PaginationResponse } from '@/types';
import {
  useExportActiveUserMutation,
  useExportDepositMutation,
  useExportIdleUserMutation,
  useExportLoginMutation,
  useExportSignUpMutation,
  useExportWithdrawMutation,
} from '@/store/api/ExportApi';

export type ReportType = 'DEPOSIT' | 'WITHDRAW' | 'LOGIN' | 'ACTIVE_USER' | 'SIGNUP' | 'IDLE_USER';

export const useBussinessReports = () => {
  const today = new Date();

  // URL params for category, type and tab
  const [searchParams, setSearchParams] = useSearchParams();
  const activeType = searchParams.get('type') ?? 'FIRST';
  const activeTab = searchParams.get('tab') ?? 'Direct';

  const [category, setCategory] = useState(searchParams.get('category') ?? 'Deposit');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedRange, setSelectedRange] = useState<DateRange>({
    from: subDays(today, 6),
    to: today,
  });
  const [appliedRange, setAppliedRange] = useState<DateRange>({
    from: subDays(today, 6),
    to: today,
  });

  const debounceSearch = useDebounce(search);

  // Map category to report type
  const getReportType = useCallback((category: string): ReportType => {
    switch (category) {
      case 'Deposit':
        return 'DEPOSIT';
      case 'Withdraw':
        return 'WITHDRAW';
      case 'Logged in User':
        return 'LOGIN';
      case 'Active User':
        return 'ACTIVE_USER';
      case 'SignUp':
        return 'SIGNUP';
      case 'Idle Users':
        return 'IDLE_USER';
      default:
        return 'DEPOSIT';
    }
  }, []);

  const reportType = useMemo(() => getReportType(category), [category, getReportType]);
  const [exportDeposit] = useExportDepositMutation();
  const [exportWithdraw] = useExportWithdrawMutation();
  const [exportActiveUser] = useExportActiveUserMutation();
  const [exportIdleUser] = useExportIdleUserMutation();
  const [exportLogin] = useExportLoginMutation();
  const [exportSignUp] = useExportSignUpMutation();

  const exportMap: Record<ReportType, any> = {
    DEPOSIT: exportDeposit,
    WITHDRAW: exportWithdraw,
    LOGIN: exportLogin,
    ACTIVE_USER: exportActiveUser,
    SIGNUP: exportSignUp,
    IDLE_USER: exportIdleUser,
  };
  // Queries
  const depositQuery = useGetDepositReportsQuery(
    reportType === 'DEPOSIT'
      ? {
          search: debounceSearch,
          page: currentPage,
          limit: pageSize,
          category: activeType,
          fromDate: appliedRange?.from?.toISOString(),
          toDate: appliedRange?.to?.toISOString(),
          reportType: activeTab.toUpperCase(),
        }
      : skipToken
  );

  const withdrawQuery = useGetWithdrawReportQuery(
    reportType === 'WITHDRAW'
      ? {
          search: debounceSearch,
          page: currentPage,
          limit: pageSize,
          fromDate: appliedRange?.from?.toISOString(),
          toDate: appliedRange?.to?.toISOString(),
          reportType: activeTab.toUpperCase(),
        }
      : skipToken
  );

  const loginQuery = useGetLoginReportQuery(
    reportType === 'LOGIN'
      ? {
          search: debounceSearch,
          page: currentPage,
          limit: pageSize,
          fromDate: appliedRange?.from?.toISOString(),
          toDate: appliedRange?.to?.toISOString(),
          reportType: activeTab.toUpperCase(),
        }
      : skipToken
  );

  const activeUserQuery = useGetActiveUsersReportQuery(
    reportType === 'ACTIVE_USER'
      ? {
          search: debounceSearch,
          page: currentPage,
          limit: pageSize,
          fromDate: appliedRange?.from?.toISOString(),
          toDate: appliedRange?.to?.toISOString(),
          reportType: activeTab.toUpperCase(),
        }
      : skipToken
  );

  const signupQuery = useGetSignUpReportQuery(
    reportType === 'SIGNUP'
      ? {
          search: debounceSearch,
          page: currentPage,
          limit: pageSize,
          fromDate: appliedRange?.from?.toISOString(),
          toDate: appliedRange?.to?.toISOString(),
          reportType: activeTab.toUpperCase(),
        }
      : skipToken
  );

  const idleUserQuery = useGetIdleUsersReportQuery(
    reportType === 'IDLE_USER'
      ? {
          search: debounceSearch,
          page: currentPage,
          limit: pageSize,
          fromDate: appliedRange?.from?.toISOString(),
          toDate: appliedRange?.to?.toISOString(),
          reportType: activeTab.toUpperCase(),
        }
      : skipToken
  );

  const reportMap = useMemo(
    () => ({
      DEPOSIT: depositQuery,
      WITHDRAW: withdrawQuery,
      LOGIN: loginQuery,
      ACTIVE_USER: activeUserQuery,
      SIGNUP: signupQuery,
      IDLE_USER: idleUserQuery,
    }),
    [depositQuery, withdrawQuery, loginQuery, activeUserQuery, signupQuery, idleUserQuery]
  );

  // Normalize API data
  const normalizeReportData = useCallback((reportType: ReportType, response: any) => {
    if (!response) return [];
    switch (reportType) {
      case 'DEPOSIT':
        return response?.deposits ?? response?.data ?? [];
      case 'WITHDRAW':
        return response?.withdraws ?? [];
      case 'LOGIN':
        return response?.logins ?? [];
      case 'ACTIVE_USER':
        return response?.activeUsers ?? [];
      case 'SIGNUP':
        return response?.signups ?? [];
      case 'IDLE_USER':
        return response?.idleUsers ?? [];
      default:
        return [];
    }
  }, []);

  const { data: apiResponse, isLoading, isFetching, refetch } = reportMap[reportType];
  const tableData = useMemo(
    () => normalizeReportData(reportType, apiResponse),
    [reportType, apiResponse, normalizeReportData]
  );

  const { rotating, handleRefresh } = useRefresh(refetch);

  const hasPagination = (data: unknown): data is PaginationResponse => {
    return typeof data === 'object' && data !== null && 'pagination' in data;
  };
  const totalItems = hasPagination(apiResponse) ? apiResponse.pagination?.totalItems : undefined;

  // Handlers
  const handleCategoryChange = useCallback(
    (selected: string) => {
      setCategory(selected);
      setCurrentPage(1);
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('category', selected);
        return params;
      });
    },
    [setSearchParams]
  );

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setCurrentPage(1);
  }, []);

  const resetPage = useCallback(() => setCurrentPage(1), []);

  const handleTypeChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('type', tabId);
        setCurrentPage(1);
        setSearch('');
        return params;
      });
    },
    [setSearchParams]
  );

  const handleTabChange = useCallback(
    (tabId: string) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        params.set('tab', tabId);
        setCurrentPage(1);
        setSearch('');
        return params;
      });
    },
    [setSearchParams]
  );
  const handleExport = async (type: string) => {
    if (!tableData || tableData.length === 0) {
      return showToastMessage('error', 'No Data To Export');
    }

    const exportFn = exportMap[reportType];

    if (!exportFn) {
      return showToastMessage('error', 'Invalid report type');
    }

    try {
      const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const result = await exportFn({
        timezone: userTimezone,
        exportFormat: type,
        search: debounceSearch,
        fromDate: appliedRange?.from?.toISOString(),
        toDate: appliedRange?.to?.toISOString(),
        reportType: activeTab.toUpperCase(),
        category: activeType,
      }).unwrap();

      if (result?.success) {
        showToastMessage('success', 'File exported successfully');
      } else {
        showToastMessage('error', result?.message || 'Failed to export');
      }
    } catch (error) {
      showToastMessage('error', 'Export failed');
    }
  };
  return {
    category,
    search,
    currentPage,
    pageSize,
    selectedRange,
    appliedRange,
    activeType,
    activeTab,
    tableData,
    totalItems,
    isLoading,
    isFetching,
    rotating,
    handleRefresh,
    handleCategoryChange,
    handleSearchChange,
    resetPage,
    setAppliedRange,
    setSelectedRange,
    setCurrentPage,
    handleTypeChange,
    handleTabChange,
    setPageSize,
    reportType,
    handleExport,
  };
};
