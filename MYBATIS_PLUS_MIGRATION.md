# MyBatis-Plus 迁移完成说明

## ✅ 迁移完成

项目已成功从 **Spring Data JPA** 迁移到 **MyBatis-Plus** 框架！

## 📁 项目结构

```
src/main/
├── java/com/example/demo/
│   ├── config/
│   │   ├── SecurityConfig.java              # Spring Security配置
│   │   └── MybatisPlusConfig.java           # MyBatis-Plus配置（新增）
│   ├── controller/
│   │   └── LoginController.java             # 控制器（已更新）
│   ├── entity/
│   │   └── User.java                        # 用户实体（已更新为MP注解）
│   ├── repository/
│   │   └── UserMapper.java                  # Mapper接口（新增，替代UserRepository）
│   └── DemoApplication.java                 # 启动类
└── resources/
    ├── mapper/
    │   └── UserMapper.xml                   # SQL映射文件（新增）
    ├── static/                              # 静态资源
    └── application.properties               # 配置文件（已更新）
```

## 🔧 主要变更

### 1. pom.xml - 依赖变更

**移除：**
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

**添加：**
```xml
<!-- MyBatis-Plus -->
<dependency>
    <groupId>com.baomidou</groupId>
    <artifactId>mybatis-plus-boot-starter</artifactId>
    <version>3.5.3.1</version>
</dependency>

<!-- Lombok -->
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <optional>true</optional>
</dependency>
```

### 2. application.properties - 配置变更

**移除JPA配置：**
```properties
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL5InnoDBDialect
```

**添加MyBatis-Plus配置：**
```properties
# MyBatis-Plus配置
mybatis-plus.mapper-locations=classpath:mapper/*.xml
mybatis-plus.type-aliases-package=com.example.demo.entity
mybatis-plus.configuration.map-underscore-to-camel-case=true
mybatis-plus.configuration.log-impl=org.apache.ibatis.logging.stdout.StdOutImpl
```

### 3. User实体类 - 注解变更

**JPA注解 → MyBatis-Plus注解：**

| JPA | MyBatis-Plus | 说明 |
|-----|--------------|------|
| `@Entity` | `@TableName("users")` | 表名映射 |
| `@Id @GeneratedValue` | `@TableId(type = IdType.AUTO)` | 主键自增 |
| `@Column(name = "xxx")` | `@TableField("xxx")` | 字段映射 |
| 手动getter/setter | `@Data` (Lombok) | 自动生成 |

**之前（JPA）：**
```java
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String username;
    // ... 手动编写的getter/setter
}
```

**现在（MyBatis-Plus）：**
```java
@Data
@TableName("users")
public class User {
    @TableId(type = IdType.AUTO)
    private Long id;
    
    @TableField("username")
    private String username;
    // ... Lombok自动生成getter/setter
}
```

### 4. Repository → Mapper

**之前（JPA）：**
```java
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    User findByUsername(String username);
}
```

**现在（MyBatis-Plus）：**
```java
@Mapper
public interface UserMapper extends BaseMapper<User> {
    User findByUsername(@Param("username") String username);
}
```

### 5. XML映射文件

位置：`src/main/resources/mapper/UserMapper.xml`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN" 
    "http://mybatis.org/dtd/mybatis-3-mapper.dtd">

<mapper namespace="com.example.demo.repository.UserMapper">

    <!-- 根据用户名查询用户 -->
    <select id="findByUsername" resultType="com.example.demo.entity.User">
        SELECT * FROM users WHERE username = #{username}
    </select>

    <!-- 按创建时间范围查询用户 -->
    <select id="findUsersByDateRange" resultType="com.example.demo.entity.User">
        SELECT * FROM users 
        WHERE created_at BETWEEN #{startDate} AND #{endDate} 
        ORDER BY created_at DESC
    </select>

    <!-- 模糊搜索用户名 -->
    <select id="searchUsersByUsername" resultType="com.example.demo.entity.User">
        SELECT * FROM users 
        WHERE username LIKE CONCAT('%', #{keyword}, '%')
        ORDER BY username ASC
    </select>

</mapper>
```

### 6. Controller更新

**之前（JPA）：**
```java
@Autowired
private UserRepository userRepository;

@PostMapping("/login")
public ResponseEntity<String> login(...) {
    User user = userRepository.findByUsername(username);
    // ...
}
```

**现在（MyBatis-Plus）：**
```java
@Autowired
private UserMapper userMapper;

@PostMapping("/login")
public ResponseEntity<String> login(...) {
    // 使用XML配置的自定义查询
    User user = userMapper.findByUsername(username);
    // ...
}
```

## 🚀 MyBatis-Plus 核心功能

### 1. BaseMapper 提供的内置方法

`UserMapper` 继承 `BaseMapper<User>` 后，自动获得以下方法：

#### 查询方法
```java
// 查询所有
List<User> selectList(null);

// 根据ID查询
User selectById(Long id);

// 条件查询
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("username", "admin");
List<User> users = userMapper.selectList(wrapper);

// 分页查询
Page<User> page = new Page<>(1, 10);
userMapper.selectPage(page, null);
```

#### 插入方法
```java
User user = new User();
user.setUsername("test");
user.setPasswordHash("123456");
userMapper.insert(user);
```

#### 更新方法
```java
User user = new User();
user.setId(1L);
user.setUsername("newname");
userMapper.updateById(user);
```

#### 删除方法
```java
// 根据ID删除
userMapper.deleteById(1L);

// 条件删除
QueryWrapper<User> wrapper = new QueryWrapper<>();
wrapper.eq("username", "test");
userMapper.delete(wrapper);
```

### 2. QueryWrapper 条件构造器

```java
// 等于
wrapper.eq("username", "admin");

// 模糊查询
wrapper.like("username", "admin");

// 范围查询
wrapper.between("created_at", startDate, endDate);

// 大于/小于
wrapper.gt("age", 18);
wrapper.lt("age", 60);

// 排序
wrapper.orderByDesc("created_at");
wrapper.orderByAsc("username");

// 组合条件
wrapper.eq("status", 1)
       .like("username", keyword)
       .orderByDesc("created_at");
```

### 3. XML自定义SQL

对于复杂查询，在XML中定义：

```xml
<select id="complexQuery" resultType="com.example.demo.entity.User">
    SELECT * FROM users 
    WHERE username LIKE CONCAT('%', #{keyword}, '%')
    AND created_at >= #{date}
    ORDER BY created_at DESC
</select>
```

在Mapper接口中声明：
```java
List<User> complexQuery(@Param("keyword") String keyword, 
                        @Param("date") Date date);
```

## 📝 API端点示例

### 登录
```bash
POST /api/login?username=admin&password=123456
```

### 查询所有用户
```bash
GET /api/users
```

### 条件查询
```bash
GET /api/users/query?username=admin
```

### 日期范围查询
```bash
GET /api/users/date-range?startDate=1234567890&endDate=1234567899
```

### 模糊搜索
```bash
GET /api/users/search?keyword=admin
```

### 根据ID查询
```bash
GET /api/users/1
```

### 创建用户
```bash
POST /api/users
Content-Type: application/json

{
    "username": "newuser",
    "passwordHash": "password123"
}
```

### 更新用户
```bash
PUT /api/users/1
Content-Type: application/json

{
    "username": "updatedname",
    "passwordHash": "newpassword"
}
```

### 删除用户
```bash
DELETE /api/users/1
```

## 🎯 MyBatis-Plus vs JPA 对比

| 特性 | MyBatis-Plus | JPA |
|------|--------------|-----|
| SQL控制 | ✅ 完全控制，XML配置 | ❌ 自动生成，有限控制 |
| 学习曲线 | ✅ 简单，易上手 | ❌ 较复杂 |
| 性能优化 | ✅ 直接优化SQL | ⚠️ 需要理解ORM机制 |
| 动态查询 | ✅ QueryWrapper灵活 | ⚠️ Specification较复杂 |
| 数据库迁移 | ⚠️ 需注意SQL兼容性 | ✅ 较好的数据库无关性 |
| 复杂联表 | ✅ 原生SQL支持 | ⚠️ JPQL限制较多 |
| 缓存机制 | ✅ 一级/二级缓存 | ✅ L1/L2缓存 |

## ✨ 优势

1. **SQL可见可控** - 所有SQL都在XML中，便于优化和调试
2. **学习成本低** - 只需会SQL即可快速上手
3. **性能优秀** - 无ORM开销，直接执行SQL
4. **灵活性强** - 支持复杂查询、存储过程等
5. **内置CRUD** - BaseMapper提供常用方法，无需重复编写
6. **条件构造器** - QueryWrapper让动态查询更简单
7. **分页支持** - 内置分页插件，使用方便

## ⚠️ 注意事项

1. **Mapper扫描** - 确保启动类或配置类上有 `@MapperScan` 或在Mapper接口上标注 `@Mapper`
2. **XML位置** - XML文件必须放在 `resources/mapper/` 目录
3. **命名空间** - XML的namespace必须与Mapper接口全路径一致
4. **参数绑定** - 多参数必须使用 `@Param` 注解
5. **字段映射** - 开启驼峰转换：`map-underscore-to-camel-case=true`
6. **Lombok** - 实体类使用 `@Data` 需要IDE安装Lombok插件

## 🔗 相关文档

- [MyBatis-Plus官方文档](https://baomidou.com/)
- [MyBatis官方文档](https://mybatis.org/mybatis-3/)

## 🎉 总结

迁移完成后，您获得了：
- ✅ 更灵活的SQL控制能力
- ✅ 更简单的开发体验
- ✅ 更好的性能优化空间
- ✅ 完整的CRUD功能
- ✅ 丰富的查询方式（XML、QueryWrapper、注解）

项目已完全迁移到MyBatis-Plus，可以开始使用了！
