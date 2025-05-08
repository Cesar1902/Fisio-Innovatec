import { Stack } from 'expo-router';

export default function MedicalHistoryLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="details" 
        options={{
          headerShown: false
        }}
      />
    </Stack>
  );
}