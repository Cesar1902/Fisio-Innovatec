import { Stack } from 'expo-router';

export default function PatientsHistoryLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="Register" 
        options={{
          headerShown: false
        }}
      />
    </Stack>
  );
}