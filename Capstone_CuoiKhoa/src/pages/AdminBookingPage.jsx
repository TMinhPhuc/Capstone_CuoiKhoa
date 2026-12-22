import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Breadcrumb, Button, Input, Modal, Table } from "antd";
import useDatPhongStore from "../zustand/useDatPhongStore";
import DatPhongFormModal from "../components/DatPhongFormModal";

const formatDateDisplay = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("vi-VN");
};

export default function AdminBookingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keywords = searchParams.get("keywords") || "";

  const [searchValue, setSearchValue] = useState(keywords);
  const [pageIndex, setPageIndex] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingDatPhong, setEditingDatPhong] = useState(null);

  const {
    datPhongList,
    loading,
    actionLoading,
    getDatPhongList,
    createDatPhong,
    updateDatPhong,
    deleteDatPhong,
  } = useDatPhongStore();

  useEffect(() => {
    setSearchValue(keywords);
  }, [keywords]);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      if (isMounted) {
        await getDatPhongList();
      }
    };
    fetchData();
    return () => {
      isMounted = false;
    };
  }, [getDatPhongList]);

  const filteredList = datPhongList.filter((item) => {
    if (!keywords.trim()) return true;
    const query = keywords.trim().toLowerCase();
    return (
      String(item.id).includes(query) ||
      String(item.maPhong).includes(query) ||
      String(item.maNguoiDung).includes(query)
    );
  });

  const handleSearch = (value) => {
    const trimmed = value.trim();
    setPageIndex(1);
    setSearchParams(trimmed ? { keywords: trimmed } : {});
  };

  const handleOpenCreateModal = () => {
    setEditingDatPhong(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (record) => {
    setEditingDatPhong(record);
    setIsFormModalOpen(true);
  };

  const handleSubmitForm = async (payload) => {
    const success = editingDatPhong
      ? await updateDatPhong(editingDatPhong.id, payload)
      : await createDatPhong(payload);

    if (success) {
      setIsFormModalOpen(false);
      setEditingDatPhong(null);
    }
  };

  const handleConfirmDelete = (record) => {
    Modal.confirm({
      title: "Xác nhận xóa đơn đặt phòng",
      content: `Bạn có chắc chắn muốn xóa đơn đặt phòng #${record.id} (Mã phòng: ${record.maPhong}) không?`,
      okText: "Xóa",
      okType: "danger",
      cancelText: "Hủy",
      onOk: async () => {
        await deleteDatPhong(record.id);
      },
    });
  };

  const columns = [
    {
      title: "Mã đặt phòng",
      dataIndex: "id",
      key: "id",
      width: 130,
      render: (id) => <span className="font-medium text-slate-700">#{id}</span>,
    },
    {
      title: "Mã phòng",
      dataIndex: "maPhong",
      key: "maPhong",
      width: 120,
      render: (maPhong) => (
        <Link to={`/admin/rooms/${maPhong}`} className="text-blue-600 hover:underline">
          Phòng #{maPhong}
        </Link>
      ),
    },
    {
      title: "Mã người dùng",
      dataIndex: "maNguoiDung",
      key: "maNguoiDung",
      width: 140,
      render: (maNguoiDung) => <span>#{maNguoiDung}</span>,
    },
    {
      title: "Ngày đến",
      dataIndex: "ngayDen",
      key: "ngayDen",
      render: (value) => <span>{formatDateDisplay(value)}</span>,
    },
    {
      title: "Ngày đi",
      dataIndex: "ngayDi",
      key: "ngayDi",
      render: (value) => <span>{formatDateDisplay(value)}</span>,
    },
    {
      title: "Số lượng khách",
      dataIndex: "soLuongKhach",
      key: "soLuongKhach",
      width: 130,
      align: "center",
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 280,
      render: (_, record) => (
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/admin/bookings/${record.id}`}>
            <Button size="small">Xem thông tin chi tiết</Button>
          </Link>
          <Button size="small" type="primary" ghost onClick={() => handleOpenEditModal(record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => handleConfirmDelete(record)}
            aria-label={`Xóa đơn đặt phòng ${record.id}`}
          >
            X
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <Breadcrumb
        className="mb-4"
        items={[
          { title: "Dashboard" },
          { title: "Quản lý đặt phòng" },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <Button type="primary" onClick={handleOpenCreateModal}>
            Thêm đặt phòng
          </Button>
          <span className="text-xs text-slate-500">Tổng cộng {filteredList.length} đơn</span>
        </div>

        <div className="w-full sm:w-96">
          <Input.Search
            placeholder="Tìm theo mã đơn, mã phòng hoặc mã người dùng"
            enterButton="Tìm"
            allowClear
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onSearch={handleSearch}
          />
        </div>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={filteredList}
        loading={loading}
        bordered
        scroll={{ x: 960 }}
        pagination={{
          current: pageIndex,
          pageSize,
          total: filteredList.length,
          showSizeChanger: true,
          showTotal: (total) => `Tổng ${total} đơn đặt phòng`,
          onChange: (nextPage, nextPageSize) => {
            setPageIndex(nextPageSize !== pageSize ? 1 : nextPage);
            setPageSize(nextPageSize);
          },
        }}
      />

      <DatPhongFormModal
        open={isFormModalOpen}
        onCancel={() => {
          setIsFormModalOpen(false);
          setEditingDatPhong(null);
        }}
        onSubmit={handleSubmitForm}
        editingDatPhong={editingDatPhong}
        loading={actionLoading}
      />
    </div>
  );
}