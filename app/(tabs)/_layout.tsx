import CustomDrawerContent from '@/components/CustomDrawerContent';
import { Colors } from '@/constants/Colors';
import { Home, Users, Map, User, Settings, HelpCircle } from 'lucide-react-native';
import { Drawer } from 'expo-router/drawer';
import { useColorScheme } from 'react-native';

export default function DrawerLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';

  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: Colors[theme].primary,
        drawerInactiveTintColor: Colors[theme].text,
        drawerActiveBackgroundColor: Colors[theme].surfaceHighlight,
        drawerStyle: {
          backgroundColor: Colors[theme].surface,
          width: 280,
        },
        drawerLabelStyle: {
          fontSize: 16,
          fontWeight: '500',
          marginLeft: 12,
        },
        drawerItemStyle: {
          borderRadius: 12,
          marginHorizontal: 12,
          paddingHorizontal: 12,
          paddingVertical: 4,
        },
        swipeEdgeWidth: 80,
        swipeEnabled: true,
      }}>
      <Drawer.Screen
        name="index"
        options={{
          title: 'Home',
          drawerIcon: ({ color }) => <Home size={22} color={color} />,
        }}
      />
      <Drawer.Screen
        name="map"
        options={{
          title: 'Map',
          drawerIcon: ({ color }) => <Map size={22} color={color} />,
        }}
      />
      <Drawer.Screen
        name="customers"
        options={{
          title: 'Customers',
          drawerIcon: ({ color }) => <Users size={22} color={color} />,
        }}
      />
      <Drawer.Screen
        name="account"
        options={{
          title: 'Account',
          drawerIcon: ({ color }) => <User size={22} color={color} />,
        }}
      />
      <Drawer.Screen
        name="more"
        options={{
          title: 'Settings',
          drawerIcon: ({ color }) => <Settings size={22} color={color} />,
        }}
      />
      <Drawer.Screen
        name="help"
        options={{
          title: 'Help',
          drawerIcon: ({ color }) => <HelpCircle size={22} color={color} />,
        }}
      />
      <Drawer.Screen
        name="explore"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
    </Drawer>
  );
}
