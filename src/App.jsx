import { useState, useRef, useEffect } from "react";
//Bootstrap
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
//axios
import axios from "axios";

import "./index.css";

const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function App() {
  let emailRef = useRef();
  let passwordRef = useRef();
  let [error, setError] = useState();
  let [isAuth, setAuth] = useState(false);
  let tokenRef = useRef();
  let [productList, setProductList] = useState({});
  const [tempProduct, setTempProduct] = useState(null);

  //登入檢查
  async function loginCheck() {
    if (document.cookie) {
      try {
        //讀取 Cookie
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("hexToken="))
          ?.split("=")[1];
        tokenRef.current = token;
        let res = await axios.post(
          `${API_BASE}/v2/api/user/check`,
          {},
          {
            headers: {
              Authorization: token,
            },
          },
        );
        if (res.data.success) {
          setAuth(true);
          return true;
        } else {
          setAuth(false);
          return false;
        }
      } catch (error) {
        setAuth(false);
      }
    }
  }

  //登入
  const login = async () => {
    try {
      let res = await axios.post(`${API_BASE}/v2/admin/signin`, {
        username: emailRef.current.value,
        password: passwordRef.current.value,
      });
      let { token, expired } = res.data;
      //儲存cookie
      document.cookie = `hexToken=${token};expires=${new Date(expired)};`;
      tokenRef.current = document.cookie
        .split("; ")
        .find((row) => row.startsWith("hexToken="))
        ?.split("=")[1];
      setAuth(true);
      //取的產品清單
      await getProductList();
    } catch (error) {
      setError(error.response.data.message);
    }
  };

  //取得產品清單
  const getProductList = async () => {
    try {
      let res = await axios.get(
        `${API_BASE}/v2/api/${API_PATH}/admin/products/all`,
        {
          headers: {
            Authorization: tokenRef.current,
          },
        },
      );
      setProductList(res.data.products);
    } catch (error) {}
  };

  //執行登入檢查
  useEffect(() => {
    (async () => {
      if (await loginCheck()) {
        await getProductList();
      }
    })();
  }, []);

  // 渲染產品細節
  const productDetail = (data) => {
    setTempProduct(
      <div className="card mx-auto" style={{ width: "40rem" }}>
        <div className="container">
          <div id="carouselExample" className="carousel slide">
            <div className="carousel-inner">
              <div className="carousel-item active">
                <img
                  src={data.imageUrl}
                  className="d-block w-100"
                  alt="Main Image"
                  style={{ height: "500px", objectFit: "cover" }}
                />
              </div>
              {data.imagesUrl.map((image, index) => {
                return (
                  <div className="carousel-item" key={index}>
                    <img
                      src={image}
                      className="d-block w-100 img-fluid"
                      style={{ height: "500px", objectFit: "cover" }}
                      alt=""
                    />
                  </div>
                );
              })}

              <button
                className="carousel-control-prev"
                type="button"
                data-bs-target="#carouselExample"
                data-bs-slide="prev"
              >
                <span
                  className="carousel-control-prev-icon"
                  aria-hidden="true"
                ></span>
                <span className="visually-hidden">Previous</span>
              </button>
              <button
                className="carousel-control-next"
                type="button"
                data-bs-target="#carouselExample"
                data-bs-slide="next"
              >
                <span
                  className="carousel-control-next-icon"
                  aria-hidden="true"
                ></span>
                <span className="visually-hidden">Next</span>
              </button>
            </div>
          </div>

          <div className="card-body">
            <h5 className="card-title">{data.title}</h5>
            <div className="card-text">
              <ul className="list-group list-group-flush">
                <li className="list-group-item">分類：{data.category}</li>
                <li className="list-group-item">{data.content}</li>
                <li className="list-group-item">描述：{data.description}</li>
                <li className="list-group-item">
                  價格：
                  <span
                    style={{ color: "gray", textDecoration: "line-through" }}
                  >
                    {data.origin_price}
                  </span>
                  <span>/{data.price} 元</span>
                </li>
              </ul>
            </div>
            <a
              href="#"
              className="btn btn-primary"
              onClick={removeProductDetail}
            >
              關閉
            </a>
          </div>
        </div>
      </div>,
    );
  };

  //   關閉產品細節
  const removeProductDetail = () => {
    setTempProduct(null);
  };

  return (
    <>
      {!isAuth ? (
        <div
          className="container col-4 mt-5 border"
          style={{ height: "320px" }}
        >
          <h1 className="mt-3">請先登入</h1>
          <form>
            <div className="m-4">
              <input
                style={{ height: "50px" }}
                placeholder="email address"
                type="email"
                className="form-control"
                id="InputEmail1"
                ref={emailRef}
              />
            </div>
            <div className="m-4 ">
              <input
                style={{ height: "50px" }}
                placeholder="Password"
                type="password"
                className="form-control"
                id="InputPassword1"
                ref={passwordRef}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                if (!emailRef.current.value) {
                  setError("請輸入電子郵件");
                } else if (!passwordRef.current.value) {
                  setError("請輸入密碼");
                } else {
                  setError("");
                  login();
                }
              }}
            >
              Submit
            </button>
            <p className="pt-3 text-danger">{error}</p>
          </form>
        </div>
      ) : (
        <>
          <div className="container">
            <table className="table caption-top">
              <caption className="fs-4">產品列表</caption>
              <thead>
                <tr>
                  <th scope="col">產品名稱</th>
                  <th scope="col">產品原價</th>
                  <th scope="col">產品售價</th>
                  <th scope="col">是否啟用</th>
                  <th scope="col">查看細節</th>
                </tr>
              </thead>
              <tbody className="table-group-divider">
                {Object.values(productList).map((item) => {
                  return (
                    <tr key={item.id}>
                      <th scope="row">{item.title}</th>
                      <td>{item.origin_price}</td>
                      <td>{item.price}</td>
                      <td>{item.is_enabled ? "啟用" : "未啟用"}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => productDetail(item)}
                          className="btn btn-outline-primary"
                        >
                          詳細內容
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* product detail */}
          <div className="container">{tempProduct}</div>
        </>
      )}
    </>
  );
}

export default App;
