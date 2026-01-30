import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  CreditCardOutlined,
  BarChartOutlined
} from '@ant-design/icons';

const icons = {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  CreditCardOutlined,
  BarChartOutlined
};

const dashboard = {
  id: 'group-dashboard',
  title: 'Navigation',
  type: 'group',
  children: [
    {
      id: 'dashboard',
      title: 'Dashboard',
      type: 'item',
      url: '/dashboard/default',
      icon: icons.DashboardOutlined,
      breadcrumbs: false
    },
    {
      id: 'analytics',
      title: 'Analytics',
      type: 'item',
      url: '/analytics',
      icon: icons.BarChartOutlined,
      breadcrumbs: false
    },
    {
      id: 'transactions',
      title: 'Transactions',
      type: 'item',
      url: '/transactions',
      icon: icons.ShoppingOutlined,
      breadcrumbs: false
    },
    {
      id: 'user-management',
      title: 'Users',
      type: 'item',
      url: '/user-management',
      icon: icons.UserOutlined,
      breadcrumbs: false
    },
    {
      id: 'cards',
      title: 'Cards',
      type: 'item',
      url: '/cards',
      icon: icons.CreditCardOutlined,
      breadcrumbs: false
    }
  ]
};

export default dashboard;
