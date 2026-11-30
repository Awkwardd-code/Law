"""MongoDB setup helper.

This project uses PyMongo directly for application data access. Configure your
MongoDB connection through environment variables instead of using MySQL.
"""

import os


def get_mongo_settings():
    return {
        'MONGODB_URI': os.environ.get('MONGODB_URI', 'mongodb://localhost:27017/'),
        'MONGODB_DATABASE': os.environ.get('MONGODB_DATABASE', 'anweshon'),
    }


if __name__ == '__main__':
    print('MongoDB environment configuration:')
    for key, value in get_mongo_settings().items():
        print(f'{key}={value}')
