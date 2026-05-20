resource "aws_db_subnet_group" "db" {
  name       = "${var.project}-db-subnet"
  subnet_ids = module.vpc.private_subnets
}

resource "aws_db_instance" "postgres" {
  identifier = "${var.project}-pg"
  engine = "postgres"
  engine_version = "16.1"
  instance_class = "db.t4g.small"
  username = "nous"
  password = "change-me"
  db_subnet_group_name = aws_db_subnet_group.db.name
  allocated_storage = 20
  skip_final_snapshot = true
}
