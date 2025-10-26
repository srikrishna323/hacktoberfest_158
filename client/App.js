import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import SplitBillScreen from './screens/SplitBillScreen';
import SettlementScreen from './screens/SettlementScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerTitleAlign: 'center' }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="SplitBill" component={SplitBillScreen} />
        <Stack.Screen name="Settlement" component={SettlementScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
