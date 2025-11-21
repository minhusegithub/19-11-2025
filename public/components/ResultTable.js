const USERS_PER_PAGE = 5;

function ResultTable({ keyword, user, onAdded }) {
    const [users, setUsers] = React.useState([]); 
    const [loading, setLoading] = React.useState(true); 
    const [editing, setEditing] = React.useState(null); 
    const [currentPage, setCurrentPage] = React.useState(1);

    // Fetch users from backend 
    React.useEffect(() => {
        async function loadUsers() {
            try {
                const res = await fetch("http://localhost:5000/api/users");
                const data = await res.json();
                setUsers(data);
            } catch (error) {
                console.error('Error fetching users:', error);
            } finally {
                setLoading(false);
            }
        }
        loadUsers();
    }, []); 
    
    // Add new user to backend
    React.useEffect(() => {
        if (!user) return;
        async function createUser() {
            try {
                const res = await fetch("http://localhost:5000/api/users", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(user)
                });
                const newUser = await res.json();
                setUsers((prev) => [newUser, ...prev]);
                onAdded();
            } catch (error) {
                console.error('Error adding user:', error);
            }
        }
        createUser();
    }, [user]);

    function editUser(user) {
        setEditing({ ...user, address: { ...user.address } });
    }

    const handleEditChange = (id, value) => {
        setEditing((prev) => {
            if (["street", "suite", "city"].includes(id)) {
                return { ...prev, address: { ...prev.address, [id]: value } };
            }
            return { ...prev, [id]: value };
        });
    };

    // Save edited user to backend
    async function saveUser() {
        try {
            const res = await fetch(`http://localhost:5000/api/users/${editing._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editing)
            });
            const updatedUser = await res.json();
            setUsers(prev => prev.map(u => 
                u._id === updatedUser._id ? updatedUser : u
            ));
            setEditing(null);
        } catch (error) {
            console.error('Error updating user:', error);
        }
    }

    // Delete user from backend
    async function removeUser(id) {
        if (!window.confirm("Bạn có chắc chắn muốn xóa?")) return;
        try {
            await fetch(`http://localhost:5000/api/users/${id}`, { method: "DELETE" });
            setUsers((prev) => prev.filter((u) => u._id !== id));
        } catch (error) {
            console.error('Error deleting user:', error);
        }
    }

    const filteredUsers = users.filter(
        (u) =>
            u.name.toLowerCase().includes(keyword.toLowerCase()) || 
            u.username.toLowerCase().includes(keyword.toLowerCase()) 
    );

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / USERS_PER_PAGE));
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * USERS_PER_PAGE,
        currentPage * USERS_PER_PAGE
    );

    React.useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage]);

    const goToPrevPage = () => setCurrentPage((prev) => Math.max(1, prev - 1));
    const goToNextPage = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1));

    if (loading) {
        return <div>Đang tải dữ liệu...</div>;
    }

    return (
        <div>
            {editing && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h4>Sửa người dùng</h4>
                        <div>
                            <label htmlFor="edit-name">Name: </label>
                            <input
                                id="edit-name" type="text" value={editing.name}
                                onChange={(e) => handleEditChange("name", e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="edit-username">Username: </label>
                            <input
                                id="edit-username" type="text" value={editing.username}
                                onChange={(e) => handleEditChange("username", e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="edit-email">Email: </label>
                            <input
                                id="edit-email" type="text" value={editing.email}
                                onChange={(e) => handleEditChange("email", e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="edit-phone">Phone: </label>
                            <input
                                id="edit-phone" type="text" value={editing.phone}
                                onChange={(e) => handleEditChange("phone", e.target.value)}
                            />
                        </div>
                        
                        <button onClick={saveUser}>Lưu thay đổi</button>
                        <button onClick={() => setEditing(null)}>Hủy</button>
                    </div>
                </div>
            )}

            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {paginatedUsers.map((u) => (
                        <tr key={u._id}>
                            <td>{u.name}</td>
                            <td>{u.username}</td>
                            <td>{u.email}</td>
                            <td>{u.phone}</td>
                            <td>
                                <button onClick={() => editUser(u)}>Sửa</button>
                                <button 
                                    className="btn-delete" 
                                    onClick={() => removeUser(u._id)}
                                >
                                    Xóa
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="pagination-controls">
                <button onClick={goToPrevPage} disabled={currentPage === 1}>Trước</button>
                <span>Trang {currentPage} / {totalPages}</span>
                <button onClick={goToNextPage} disabled={currentPage === totalPages}>Tiếp</button>
            </div>
        </div>
    );
}
