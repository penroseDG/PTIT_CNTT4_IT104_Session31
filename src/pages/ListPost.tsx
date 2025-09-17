import React, { useEffect, useState } from "react";
import { Table, Container, Row, Col } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import axios from "axios";

// Định nghĩa kiểu dữ liệu Post
type Posts = {
  id: number;
  title: string;
  image: string;
  date: string;
  status: boolean;
};

export default function ListPost() {
  // Quản lý mở/đóng modal
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  // State lưu thông tin của 1 post đang thêm/sửa
  const [post, setPost] = useState<Posts>({
    id: 0,
    title: "",
    image: "",
    date: "",
    status: true,
  });

  // State lưu toàn bộ danh sách bài viết
  const [posts, setPosts] = useState<Posts[]>([]);

  // Gọi API lấy dữ liệu
  async function getData() {
    try {
      const res = await axios.get("http://localhost:8080/posts");
      setPosts(res.data); // lưu vào state
    } catch (error) {
      console.log("Lỗi API", error);
    }
  }

  // Lấy dữ liệu khi load trang
  useEffect(() => {
    getData();
  }, []);

  // Xử lý thay đổi input form
  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setPost({ ...post, [name]: value });
  };

  // Thêm mới hoặc cập nhật
  const handleSave = async () => {
    if (post.id === 0) {
      // Nếu id = 0 thì là thêm mới
      const res = await axios.post("http://localhost:8080/posts", post);
      setPosts([...posts, res.data]); // cập nhật lại state
    } else {
      // Nếu có id thì là cập nhật
      await axios.put(`http://localhost:8080/posts/${post.id}`, post);
      setPosts(
        posts.map((p) => (p.id === post.id ? { ...p, ...post } : p))
      );
    }
    handleClose(); // đóng modal sau khi lưu
  };

  // Sửa: mở modal và set dữ liệu vào form
  const handleEdit = (item: Posts) => {
    setPost(item);
    handleShow();
  };

  // Xóa theo id
  const handleDelete = async (id: number) => {
    await axios.delete(`http://localhost:8080/posts/${id}`);
    setPosts(posts.filter((p) => p.id !== id));
  };

  // Chặn/Mở chặn (đổi trạng thái)
  const handleToggleStatus = async (item: Posts) => {
    const updated = { ...item, status: !item.status };
    await axios.patch(`http://localhost:8080/posts/${item.id}`, {
      status: updated.status,
    });
    setPosts(posts.map((p) => (p.id === item.id ? updated : p)));
  };

  return (
    <Container fluid className="p-4">
      <h2 className="text-center mb-4 fw-bold">📑 Danh sách bài viết</h2>

      {/* Thanh công cụ tìm kiếm + filter */}
      <Row className="mb-3 align-items-center">
        <Col md={4}>
          <Form.Control type="text" placeholder="🔍 Tìm kiếm bài viết..." />
        </Col>
        <Col md={3}>
          <Form.Select>
            <option value="">-- Trạng thái --</option>
            <option value="1">Đã xuất bản</option>
            <option value="0">Chưa xuất bản</option>
          </Form.Select>
        </Col>
        <Col md="auto">
          <Button
            variant="primary"
            onClick={() => {
              setPost({ id: 0, title: "", image: "", date: "", status: true });
              handleShow();
            }}
          >
            ➕ Thêm bài viết
          </Button>
        </Col>
      </Row>

      {/* Modal thêm/sửa bài viết */}
      <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {post.id === 0 ? "Thêm bài viết mới" : "Sửa bài viết"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Tiêu đề</Form.Label>
              <Form.Control
                type="text"
                placeholder="Nhập tiêu đề bài viết"
                name="title"
                value={post.title}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Hình ảnh (URL)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Nhập link ảnh"
                name="image"
                value={post.image}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Ngày viết</Form.Label>
              <Form.Control
                type="text"
                placeholder="Nhập ngày viết"
                name="date"
                value={post.date}
                onChange={handleChange}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Hủy
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Lưu
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Bảng danh sách */}
      <Table bordered hover responsive size="xl">
        <thead className="table-dark text-center">
          <tr>
            <th>STT</th>
            <th>Tiêu đề</th>
            <th>Hình ảnh</th>
            <th>Ngày viết</th>
            <th>Trạng thái</th>
            <th>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((item, index) => (
            <tr key={item.id} className="align-middle text-center">
              <td>{index + 1}</td>
              <td className="text-start">{item.title}</td>
              <td>
                <img
                  src={item.image}
                  alt="ảnh"
                  width={80}
                  className="rounded shadow-sm"
                />
              </td>
              <td>{item.date}</td>
              <td>
                <span
                  className={`badge ${
                    item.status ? "bg-success" : "bg-secondary"
                  }`}
                >
                  {item.status ? "Đã xuất bản" : "Chưa xuất bản"}
                </span>
              </td>
              <td>
                <Button
                  variant="warning"
                  size="sm"
                  className="me-2"
                  onClick={() => handleEdit(item)}
                >
                  ✏️ Sửa
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  className="me-2"
                  onClick={() => handleDelete(item.id)}
                >
                  🗑 Xóa
                </Button>
                <Button
                  variant={item.status ? "secondary" : "success"}
                  size="sm"
                  onClick={() => handleToggleStatus(item)}
                >
                  {item.status ? "🚫 Chặn" : "✅ Bỏ chặn"}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
}
