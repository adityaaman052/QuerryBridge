import { useAuth } from "@clerk/clerk-react";

function GetTokenButton() {
  const { getToken } = useAuth();

  const handleClick = async () => {
    try {
      // This gets the JWT for the current user session
      const token = await getToken();
      console.log("Clerk JWT token:", token);

      // You can copy this token and use it in Postman Authorization header
    } catch (err) {
      console.error("Error getting token:", err);
    }
  };

  return <button onClick={handleClick}>Get Token</button>;
}

export default GetTokenButton;
