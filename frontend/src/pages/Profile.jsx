import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // 🔥 COVER UPLOAD FUNCTION
  const handleCoverUpload = async (e) => {
    try {
      const file = e.target.files[0];
      if (!file) return;

      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("cover", file);

      const res = await axios.post(
        "http://localhost:5000/api/profile/upload-cover",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // ✅ UI update instantly
      setUser((prev) => ({
        ...prev,
        coverImage: res.data.coverImage,
      }));

      alert("Cover updated successfully!");

    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed");
    }
  };

  // 🔥 FETCH PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/profile/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("USER DATA:", res.data);
        setUser(res.data);
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

  if (!user) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* 🔥 COVER IMAGE */}
      <div className="relative w-full h-80 overflow-hidden">

        {/* Upload Button */}
        <label className="absolute top-4 right-4 bg-white px-3 py-1 rounded-lg shadow cursor-pointer text-sm hover:bg-gray-100 z-10">
          Change Cover
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              handleCoverUpload(e);
              e.target.value = null; // 🔥 same image re-upload fix
            }}
          />
        </label>

        {/* Cover Image */}
        {user.coverImage ? (
          <img
            src={`http://localhost:5000/uploads/${user.coverImage}`}
            alt="cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-600"></div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/20"></div>

      </div>

      {/* PROFILE SECTION */}
      <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl -mt-40 p-6 relative">

        <div className="flex items-center gap-6">

          {/* PROFILE IMAGE */}
          <img
            src={
              user.profileImage
                ? `http://localhost:5000/uploads/${user.profileImage}`
                : "https://via.placeholder.com/120"
            }
            alt="profile"
            className="w-36 h-36 rounded-full border-4 border-white shadow-lg object-cover"
          />

          <div>
            <h2 className="text-2xl font-bold">
              {user.name}
            </h2>

            <p className="text-gray-600">
              {user.college || "Add your college"}
            </p>

            <p className="text-gray-500">
              {user.branch || "Add your branch"}
            </p>

            <button
              onClick={() => navigate("/edit-profile")}
              className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Edit Profile
            </button>
          </div>

        </div>

        {/* BIO */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold">Bio</h3>
          <p className="text-gray-600">
            {user.bio || "No bio added yet"}
          </p>
        </div>

        {/* SKILLS */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold">Skills</h3>

          <div className="flex flex-wrap gap-2 mt-2">
            {user.skills?.length > 0 ? (
              user.skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm hover:bg-indigo-200 transition"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No skills added</p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

export default Profile;

// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";

// function Profile() {
//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         const token = localStorage.getItem("token");

//         const res = await axios.get(
//           "http://localhost:5000/api/profile/me",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         console.log("USER DATA:", res.data); // 🔥 debug
//         setUser(res.data);
//       } catch (error) {
//         console.error("Error fetching profile:", error);
//       }
//     };

//     fetchProfile();
//   }, []);

//   if (!user) {
//     return <div className="p-10">Loading...</div>;
//   }

//   return (
//     <div className="min-h-screen bg-gray-100">

//       {/* 🔥 COVER IMAGE */}
//       <div className="relative w-full h-80 overflow-hidden">

//         <label className="absolute top-4 right-4 bg-white px-3 py-1 rounded-lg shadow cursor-pointer text-sm hover:bg-gray-100">
//   Change Cover
//   <input
//     type="file"
//     accept="image/*"
//     className="hidden"
//     onChange={handleCoverUpload}
//   />
// </label>

//         {user.coverImage ? (
//           <img
//             src={`http://localhost:5000/uploads/${user.coverImage}`}
//             alt="cover"
//             className="w-full h-full object-cover"
//           />
//         ) : (
//           <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-600"></div>
//         )}

//         {/* Overlay */}
//         <div className="absolute inset-0 bg-black/20"></div>
             

   

//       </div>

//       {/* PROFILE SECTION */}
//       <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl -mt-40 p-6 relative">

//         <div className="flex items-center gap-6">

//           {/* PROFILE IMAGE */}
//           <img
//             src={
//               user.profileImage
//                 ? `http://localhost:5000/uploads/${user.profileImage}`
//                 : "https://via.placeholder.com/120"
//             }
//             alt="profile"
//             className="w-38 h-38 rounded-full border-2 border-black shadow-lg object-cover"
//           />

//           <div>
//             <h2 className="text-2xl font-bold ">
//               {user.name}
//             </h2>

//             <p className="text-gray-600">
//               {user.college || "Add your college"}
//             </p>

//             <p className="text-gray-500">
//               {user.branch || "Add your branch"}
//             </p>

//             <button
//               onClick={() => navigate("/edit-profile")}
//               className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
//             >
//               Edit Profile
//             </button>
//           </div>

//         </div>

//         {/* BIO */}
//         <div className="mt-6">
//           <h3 className="text-lg font-semibold">Bio</h3>
//           <p className="text-gray-600">
//             {user.bio || "No bio added yet"}
//           </p>
//         </div>

//         {/* SKILLS */}
//         <div className="mt-6">
//           <h3 className="text-lg font-semibold">Skills</h3>

//           <div className="flex flex-wrap gap-2 mt-2">
//             {user.skills?.length > 0 ? (
//               user.skills.map((skill, index) => (
//                 <span
//                   key={index}
//                   className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm hover:bg-indigo-200 transition"
//                 >
//                   {skill}
//                 </span>
//               ))
//             ) : (
//               <p className="text-gray-500">No skills added</p>
//             )}
//           </div>

//         </div>

//       </div>
//     </div>
//   );
// }

// export default Profile;



// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";

// function Profile() {

//   const navigate = useNavigate();
//   const [user, setUser] = useState(null);

//   useEffect(() => {

//     const fetchProfile = async () => {

//       const token = localStorage.getItem("token");

//       const res = await axios.get(
//         "http://localhost:5000/api/profile/me",
//         {
//           headers: {
//             Authorization: `Bearer ${token}`
//           }
//         }
//       );

//       setUser(res.data);

//     };

//     fetchProfile();

//   }, []);

//   if (!user) {
//     return <div className="p-10">Loading...</div>;
//   }

//   return (

//     <div className="min-h-screen bg-gray-100">

//       {/* 🔥 COVER IMAGE (Improved) */}
//       <div className="relative h-60 w-full">

//         {user.coverImage ? (
//           <img
//             src={`http://localhost:5000/uploads/${user.coverImage}`}
//             alt="cover"
//             className="w-full h-full object-cover"
//           />
//         ) : (
//           <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-600"></div>
//         )}

//         {/* Dark Overlay (Premium Look) */}
//         <div className="absolute inset-0 bg-black bg-opacity-20"></div>

//       </div>


//       {/* PROFILE SECTION */}
//       <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-xl -mt-20 p-6 relative">

//         <div className="flex items-center gap-6">

//           {/* PROFILE IMAGE */}
//           <img
//             src={
//               user.profileImage
//                 ? `http://localhost:5000/uploads/${user.profileImage}`
//                 : "https://via.placeholder.com/120"
//             }
//             className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
//           />

//           <div>

//             <h2 className="text-2xl font-bold">
//               {user.name}
//             </h2>

//             <p className="text-gray-600">
//               {user.college || "Add your college"}
//             </p>

//             <p className="text-gray-500">
//               {user.branch || "Add your branch"}
//             </p>

//             <button
//               onClick={() => navigate("/edit-profile")}
//               className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
//             >
//               Edit Profile
//             </button>

//           </div>

//         </div>


//         {/* BIO */}
//         <div className="mt-6">

//           <h3 className="text-lg font-semibold">
//             Bio
//           </h3>

//           <p className="text-gray-600">
//             {user.bio || "No bio added yet"}
//           </p>

//         </div>


//         {/* SKILLS */}
//         <div className="mt-6">

//           <h3 className="text-lg font-semibold">
//             Skills
//           </h3>

//           <div className="flex flex-wrap gap-2 mt-2">

//             {user.skills?.length > 0 ? (
//               user.skills.map((skill, index) => (
//                 <span
//                   key={index}
//                   className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm hover:bg-indigo-200 transition"
//                 >
//                   {skill}
//                 </span>
//               ))
//             ) : (
//               <p className="text-gray-500">
//                 No skills added
//               </p>
//             )}

//           </div>

//         </div>

//       </div>

//     </div>

//   );

// }

// export default Profile;