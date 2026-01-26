import { Link } from "react-router-dom";

const NotFound: React.FC = () => {
  return (
    <div className="select-none min-h-screen flex flex-col items-center justify-center text-center px-6 bg-stone-50">
      <h1 className="text-6xl font-bold text-stone-800 mb-4">404</h1>

      <p className="text-lg text-stone-600 mb-6">
        Sorry, the page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="px-6 py-3 rounded-xl bg-stone-800 text-white font-semibold
        hover:bg-stone-900 transition"
      >
        Go to Home
      </Link>
    </div>
  );
};

export default NotFound;
